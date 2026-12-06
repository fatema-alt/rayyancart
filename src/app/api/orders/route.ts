import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendMetaCAPIEvent } from "@/lib/capi";
import { COUNTRIES } from "@/lib/currencyStore";
import { checkRateLimit } from "@/lib/rateLimit";
import { generateRandomToken, normalizePhone, getLast10Digits } from "@/lib/auth";
import { initiatePaymentGateway } from "@/lib/payments";
import { getPublicStorefrontBootstrap } from "@/lib/settingsStore";
import { cancelFailedPaymentOrder } from "@/lib/orderLifecycle";

const ALLOWED_PAYMENT_MODES = new Set(["PARTIAL_ADVANCE", "FULL_PAYMENT", "STRIPE", "BKASH"]);

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const rl = checkRateLimit(`order_create:${ip}`, 10, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { message: "খুব বেশি অর্ডার রিকোয়েস্ট পাঠানো হয়েছে। অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন।" },
        { status: 429 }
      );
    }

    const body = await req.json();
    const {
      customerName,
      customerPhone,
      customerEmail,
      destination,
      address,
      paymentMode,
      couponCode,
      countryCode,
      items,
    } = body;

    if (!customerName || !customerPhone || !address || !items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { message: "অনুগ্রহ করে সকল প্রয়োজনীয় তথ্য সঠিকভাবে প্রদান করুন।" },
        { status: 400 }
      );
    }

    const cleanName = String(customerName).trim().slice(0, 100);
    const cleanPhone = normalizePhone(String(customerPhone)).slice(0, 30);
    const last10 = getLast10Digits(cleanPhone);
    if (!last10) {
      return NextResponse.json(
        { message: "অনুগ্রহ করে সঠিক মোবাইল নম্বর প্রদান করুন।" },
        { status: 400 }
      );
    }
    const cleanEmail = customerEmail ? String(customerEmail).trim().toLowerCase().slice(0, 120) : null;
    const cleanAddress = String(address).trim().slice(0, 500);
    const cleanCouponCode = couponCode ? String(couponCode).trim().toUpperCase() : null;
    const mode = String(paymentMode || "PARTIAL_ADVANCE");
    if (!ALLOWED_PAYMENT_MODES.has(mode)) {
      return NextResponse.json(
        { message: "অকার্যকর পেমেন্ট পদ্ধতি নির্বাচিত হয়েছে।" },
        { status: 400 }
      );
    }

    // 1. Load live products & variants from DB (NO client price fallback)
    const productIds = Array.from(new Set(items.map((i: any) => String(i.id)).filter(Boolean)));
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds }, status: { not: "ARCHIVED" } },
      include: { variants: { where: { isActive: true } } },
    });
    const dbProductMap = new Map(dbProducts.map((p) => [p.id, p]));

    let serverSubtotal = 0;
    const validatedItems: Array<{
      productId: string;
      variantId: string | null;
      sku: string | null;
      productName: string;
      productImage: string;
      price: number;
      quantity: number;
      size: string | null;
      color: string | null;
    }> = [];

    for (const i of items) {
      const dbProd = dbProductMap.get(String(i.id));
      if (!dbProd) {
        return NextResponse.json(
          { message: `পণ্যটি পাওয়া যায়নি অথবা বর্তমানে অনুপলব্ধ (${String(i.name || i.id)}).` },
          { status: 400 }
        );
      }

      const safeQty = Math.min(20, Math.max(1, Math.floor(Number(i.quantity) || 1)));
      const reqSize = i.size ? String(i.size).trim() : null;
      const reqColor = i.color ? String(i.color).trim() : null;

      const matchedVariant = dbProd.variants.find(
        (v) =>
          (!v.size || v.size === reqSize) &&
          (!v.color || v.color === reqColor)
      );

      const availableStock = matchedVariant ? matchedVariant.stock : dbProd.stock;
      if (availableStock < safeQty) {
        return NextResponse.json(
          {
            message:
              availableStock <= 0
                ? `"${dbProd.name}" বর্তমানে স্টক আউট হয়ে গেছে।`
                : `"${dbProd.name}" এর মাত্র ${availableStock}টি স্টকে আছে।`,
          },
          { status: 400 }
        );
      }

      const verifiedPrice =
        matchedVariant && matchedVariant.priceOverride !== null
          ? matchedVariant.priceOverride
          : dbProd.price;

      serverSubtotal += verifiedPrice * safeQty;

      let primaryImage = matchedVariant?.image || "";
      if (!primaryImage) {
        try {
          const imgs = JSON.parse(dbProd.images);
          if (Array.isArray(imgs) && imgs[0]) primaryImage = String(imgs[0]);
        } catch {}
      }

      validatedItems.push({
        productId: dbProd.id,
        variantId: matchedVariant?.id || null,
        sku: matchedVariant?.sku || dbProd.sku || null,
        productName: dbProd.name,
        productImage: primaryImage,
        price: verifiedPrice,
        quantity: safeQty,
        size: reqSize ? reqSize.slice(0, 30) : null,
        color: reqColor ? reqColor.slice(0, 30) : null,
      });
    }

    // 2. Dynamic Shipping & Currency Calculation from DB
    const bootstrap = await getPublicStorefrontBootstrap();
    const targetDest = String(destination || "INSIDE_DHAKA");
    const matchedZone = bootstrap.shippingZones.find((z) => z.code === targetDest);

    let verifiedDeliveryCharge = bootstrap.pricing.advanceDhaka;
    let zoneCourier = "STEADFAST";

    if (matchedZone) {
      verifiedDeliveryCharge =
        matchedZone.freeShippingMinBdt && serverSubtotal >= matchedZone.freeShippingMinBdt
          ? 0
          : matchedZone.deliveryFeeBdt;
      zoneCourier = matchedZone.courierName || "STEADFAST";
    } else if (targetDest === "OUTSIDE_DHAKA") {
      verifiedDeliveryCharge = bootstrap.pricing.advanceOutside;
    } else if (targetDest.startsWith("INTERNATIONAL_")) {
      const cc = targetDest.replace("INTERNATIONAL_", "");
      const currConfig = bootstrap.currencies.find((c) => c.code === cc) || COUNTRIES[cc];
      verifiedDeliveryCharge = currConfig ? currConfig.deliveryFeeBdt : 2800;
      zoneCourier = currConfig?.deliveryCourier || "DHL_EXPRESS";
    }

    const activeCurrency =
      bootstrap.currencies.find((c) => c.code === (countryCode || (targetDest.startsWith("INTERNATIONAL_") ? targetDest.replace("INTERNATIONAL_", "") : "BGD"))) ||
      COUNTRIES.BGD;

    // 3. Atomic Coupon + Stock + Order Transaction
    const publicToken = generateRandomToken(20);
    const fullPayDiscountPct = bootstrap.pricing.fullPaymentDiscountPct;
    const isFullPayment = mode === "FULL_PAYMENT" || mode === "STRIPE";

    const createdOrder = await prisma.$transaction(async (tx) => {
      let discountAmount = 0;
      let appliedCouponCode: string | null = null;

      if (cleanCouponCode) {
        const coupon = await tx.coupon.findUnique({ where: { code: cleanCouponCode } });
        const now = new Date();
        if (
          !coupon ||
          !coupon.isActive ||
          (coupon.startsAt && now < coupon.startsAt) ||
          (coupon.expiresAt && now > coupon.expiresAt) ||
          (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) ||
          serverSubtotal < coupon.minOrderAmount
        ) {
          throw new Error("COUPON_INVALID");
        }

        discountAmount =
          coupon.discountType === "PERCENTAGE"
            ? Math.round((serverSubtotal * coupon.discountValue) / 100)
            : Math.round(coupon.discountValue);
        if (coupon.maxDiscountAmount !== null && discountAmount > coupon.maxDiscountAmount) {
          discountAmount = Math.round(coupon.maxDiscountAmount);
        }
        discountAmount = Math.min(serverSubtotal, Math.max(0, discountAmount));
        appliedCouponCode = coupon.code;

        await tx.coupon.update({
          where: { id: coupon.id },
          data: { usedCount: { increment: 1 } },
        });
      }

      // Decrement product & variant stock atomically
      for (const item of validatedItems) {
        const decProduct = await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (decProduct.count === 0) {
          throw new Error(`OUT_OF_STOCK:${item.productName}`);
        }
        if (item.variantId) {
          const decVariant = await tx.productVariant.updateMany({
            where: { id: item.variantId, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          });
          if (decVariant.count === 0) {
            throw new Error(`OUT_OF_STOCK:${item.productName}`);
          }
        }
      }

      const netSubtotal = Math.max(0, serverSubtotal - discountAmount);
      const rawTotal = netSubtotal + verifiedDeliveryCharge;
      const fullPayDiscount =
        mode === "FULL_PAYMENT" && fullPayDiscountPct > 0
          ? Math.round(rawTotal * (fullPayDiscountPct / 100))
          : 0;
      const serverGrandTotal = Math.max(0, rawTotal - fullPayDiscount);
      const totalDiscount = discountAmount + fullPayDiscount;

      const serverAdvanceAmount = isFullPayment ? serverGrandTotal : verifiedDeliveryCharge;
      const serverDueAmount = isFullPayment ? 0 : netSubtotal;

      // Generate collision-safe orderNumber
      let orderNumber = `RC-${Math.floor(100000 + Math.random() * 900000)}`;
      for (let attempt = 0; attempt < 5; attempt++) {
        const exists = await tx.order.findUnique({ where: { orderNumber } });
        if (!exists) break;
        orderNumber = `RC-${Date.now().toString().slice(-4)}${Math.floor(10 + Math.random() * 90)}`;
      }

      const isOnlineGateway = mode === "STRIPE" || mode === "BKASH";

      // Sync customer inside transaction if found
      let customerRecord = await tx.customer.findFirst({
        where: { phone: { endsWith: last10 } },
      });

      if (customerRecord) {
        customerRecord = await tx.customer.update({
          where: { id: customerRecord.id },
          data: {
            totalOrders: { increment: 1 },
            totalSpent: { increment: serverGrandTotal },
            lastOrderDate: new Date(),
            address: cleanAddress || customerRecord.address,
            email: cleanEmail || customerRecord.email,
            city:
              targetDest === "INSIDE_DHAKA"
                ? "Dhaka"
                : targetDest.startsWith("INTERNATIONAL_")
                ? targetDest.replace("INTERNATIONAL_", "")
                : "Outside Dhaka",
          },
        });
      } else {
        customerRecord = await tx.customer.create({
          data: {
            name: cleanName,
            phone: cleanPhone,
            email: cleanEmail,
            address: cleanAddress,
            city:
              targetDest === "INSIDE_DHAKA"
                ? "Dhaka"
                : targetDest.startsWith("INTERNATIONAL_")
                ? targetDest.replace("INTERNATIONAL_", "")
                : "Outside Dhaka",
            totalOrders: 1,
            totalSpent: serverGrandTotal,
            lastOrderDate: new Date(),
          },
        });
      }

      const order = await tx.order.create({
        data: {
          orderNumber,
          publicToken,
          customerId: customerRecord.id,
          customerName: cleanName,
          customerPhone: cleanPhone,
          customerEmail: cleanEmail,
          destination: targetDest,
          address: cleanAddress,
          paymentMode: mode,
          paymentStatus: isOnlineGateway ? "PENDING" : "ADVANCE_PENDING",
          subtotal: serverSubtotal,
          discountAmount: totalDiscount,
          couponCode: appliedCouponCode,
          deliveryCharge: verifiedDeliveryCharge,
          advanceAmount: serverAdvanceAmount,
          dueAmount: serverDueAmount,
          totalAmount: serverGrandTotal,
          currencyCode: activeCurrency.currency,
          exchangeRate: activeCurrency.rateAgainstBdt,
          courierName: zoneCourier,
          orderStatus: isOnlineGateway ? "PENDING_PAYMENT" : "CONFIRMED",
          items: {
            create: validatedItems,
          },
        },
        include: { items: true },
      });

      return order;
    });

    // Initiate real payment gateway redirect if configured (Stripe / bKash)
    const origin = req.nextUrl.origin || bootstrap.brand.domain;
    const isOnlineGateway = mode === "STRIPE" || mode === "BKASH";
    const gatewayResult = await initiatePaymentGateway({
      order: createdOrder,
      origin,
    });

    if (isOnlineGateway && (!gatewayResult.initiated || !gatewayResult.redirectUrl)) {
      await cancelFailedPaymentOrder({
        orderId: createdOrder.id,
        gateway: mode as "STRIPE" | "BKASH",
        rawResponse: { error: "GATEWAY_INITIATION_FAILED" },
      });
      return NextResponse.json(
        {
          message:
            mode === "BKASH"
              ? "বিকাশ পেমেন্ট গেটওয়ে বর্তমানে কনফিগার করা নেই বা অস্থায়ীভাবে অনুপলব্ধ। অনুগ্রহ করে অন্য পেমেন্ট পদ্ধতি নির্বাচন করুন।"
              : "অনলাইন কার্ড পেমেন্ট গেটওয়ে বর্তমানে অনুপলব্ধ। অনুগ্রহ করে অন্য পেমেন্ট পদ্ধতি নির্বাচন করুন।",
        },
        { status: 502 }
      );
    }

    // Server-side Meta Conversions API (CAPI) — only fire Purchase immediately for COD/offline-confirmed orders;
    // online gateways fire Purchase inside markOrderPaid after verified payment callback/webhook.
    if (!isOnlineGateway) {
      const userAgent = req.headers.get("user-agent") || "";
      sendMetaCAPIEvent({
        eventName: "Purchase",
        eventId: createdOrder.id,
        userEmail: cleanEmail || undefined,
        userPhone: cleanPhone,
        sourceUrl: `${origin}/checkout`,
        clientIpAddress: ip,
        userAgent,
        value: createdOrder.totalAmount,
        currency: "BDT",
      }).catch((err) => console.error("CAPI dispatch error:", err));
    }

    // Mark abandoned cart lead as CONVERTED
    prisma.abandonedCart
      .updateMany({
        where: {
          customerPhone: { endsWith: last10 },
          step: { in: ["CHECKOUT_STARTED", "ABANDONED", "CONTACTED"] },
        },
        data: {
          step: "CONVERTED",
          recoveredOrderId: createdOrder.orderNumber,
        },
      })
      .catch(() => {});

    return NextResponse.json({
      success: true,
      orderId: createdOrder.id,
      orderNumber: createdOrder.orderNumber,
      publicToken: createdOrder.publicToken,
      redirectUrl: gatewayResult.initiated ? gatewayResult.redirectUrl : null,
      gatewayInitiated: gatewayResult.initiated,
    });
  } catch (error: any) {
    if (error.message === "COUPON_INVALID") {
      return NextResponse.json(
        { message: "প্রদত্ত কুপন কোডটি অকার্যকর বা মেয়াদ শেষ।" },
        { status: 400 }
      );
    }
    if (typeof error.message === "string" && error.message.startsWith("OUT_OF_STOCK:")) {
      const name = error.message.replace("OUT_OF_STOCK:", "");
      return NextResponse.json(
        { message: `"${name}" পর্যাপ্ত স্টকে নেই।` },
        { status: 400 }
      );
    }
    console.error("Order creation error:", error);
    return NextResponse.json(
      { message: "অর্ডার সেভ করতে সমস্যা হয়েছে।" },
      { status: 500 }
    );
  }
}
