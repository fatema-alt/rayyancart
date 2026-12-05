import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendMetaCAPIEvent } from "@/lib/capi";
import { COUNTRIES } from "@/lib/currencyStore";
import { checkRateLimit } from "@/lib/rateLimit";
import { generateRandomToken } from "@/lib/auth";
import { initiatePaymentGateway } from "@/lib/payments";
import { getPublicStorefrontBootstrap } from "@/lib/settingsStore";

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
    const cleanPhone = String(customerPhone).trim().slice(0, 30);
    const cleanEmail = customerEmail ? String(customerEmail).trim().toLowerCase().slice(0, 120) : null;
    const cleanAddress = String(address).trim().slice(0, 500);
    const cleanCouponCode = couponCode ? String(couponCode).trim().toUpperCase() : null;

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

      let primaryImage = String(i.image || "");
      if (!primaryImage) {
        try {
          const imgs = JSON.parse(dbProd.images);
          if (Array.isArray(imgs) && imgs[0]) primaryImage = imgs[0];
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
    const mode = String(paymentMode || "PARTIAL_ADVANCE");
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
          await tx.productVariant.updateMany({
            where: { id: item.variantId, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          });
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
      const exists = await tx.order.findUnique({ where: { orderNumber } });
      if (exists) {
        orderNumber = `RC-${Date.now().toString().slice(-6)}`;
      }

      const isOnlineGateway = mode === "STRIPE" || mode === "BKASH";

      // Sync customer inside transaction if found
      const digits = cleanPhone.replace(/[^0-9]/g, "");
      const last10 = digits.length >= 10 ? digits.slice(-10) : digits;
      let customerRecord = last10
        ? await tx.customer.findFirst({ where: { phone: { contains: last10 } } })
        : null;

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
          courierName: body.courierName || zoneCourier,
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
    const gatewayResult = await initiatePaymentGateway({
      order: createdOrder,
      origin,
    });

    // Server-side Meta Conversions API (CAPI)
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

    // Mark abandoned cart lead as CONVERTED
    const digits = cleanPhone.replace(/[^0-9]/g, "");
    const last10 = digits.length >= 10 ? digits.slice(-10) : digits;
    if (last10) {
      prisma.abandonedCart
        .updateMany({
          where: {
            customerPhone: { contains: last10 },
            step: { in: ["CHECKOUT_STARTED", "ABANDONED", "CONTACTED"] },
          },
          data: {
            step: "CONVERTED",
            recoveredOrderId: createdOrder.orderNumber,
          },
        })
        .catch(() => {});
    }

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
      { message: "অর্ডার সেভ করতে সমস্যা হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}
