import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyCustomerToken, getLast10Digits } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const reviews = await prisma.review.findMany({
      where: { productId: params.id, status: "APPROVED" },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return NextResponse.json({ success: true, reviews });
  } catch (err: any) {
    console.error("Reviews GET error:", err);
    return NextResponse.json({ success: false, reviews: [] }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const rl = checkRateLimit(`review:${ip}`, 5, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json({ success: false, message: "অনুগ্রহ করে কিছুক্ষণ পর চেষ্টা করুন।" }, { status: 429 });
    }

    const body = await req.json();
    const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating) || 5)));
    const customerName = String(body.customerName || "").trim().slice(0, 80);
    const title = body.title ? String(body.title).trim().slice(0, 120) : null;
    const comment = String(body.comment || "").trim().slice(0, 1000);

    if (!customerName || !comment) {
      return NextResponse.json(
        { success: false, message: "আপনার নাম ও রিভিউ মন্তব্য লিখুন।" },
        { status: 400 }
      );
    }

    const product = await prisma.product.findUnique({ where: { id: params.id } });
    if (!product) {
      return NextResponse.json({ success: false, message: "Product not found" }, { status: 404 });
    }

    const verifiedPhone = await verifyCustomerToken(req.cookies.get("rayyan_customer_session")?.value);
    let customerId: string | null = null;
    let isVerifiedPurchase = false;

    if (verifiedPhone) {
      const last10 = getLast10Digits(verifiedPhone);
      const cust = await prisma.customer.findUnique({ where: { phone: verifiedPhone } });
      customerId = cust?.id || null;
      const priorOrder = await prisma.order.findFirst({
        where: {
          ...(last10 ? { customerPhone: { endsWith: last10 } } : { customerPhone: verifiedPhone }),
          items: { some: { productId: product.id } },
        },
      });
      isVerifiedPurchase = Boolean(priorOrder);
    }

    const review = await prisma.review.create({
      data: {
        productId: product.id,
        customerId,
        customerName,
        rating,
        title,
        comment,
        isVerifiedPurchase,
        status: "APPROVED",
      },
    });

    const agg = await prisma.review.aggregate({
      where: { productId: product.id, status: "APPROVED" },
      _avg: { rating: true },
      _count: { _all: true },
    });

    await prisma.product.update({
      where: { id: product.id },
      data: {
        ratingAvg: Math.round((agg._avg.rating || rating) * 10) / 10,
        reviewCount: agg._count._all,
      },
    });

    return NextResponse.json({
      success: true,
      review,
      ratingAvg: Math.round((agg._avg.rating || rating) * 10) / 10,
      reviewCount: agg._count._all,
    });
  } catch (err: any) {
    console.error("Review POST error:", err);
    return NextResponse.json({ success: false, message: "Failed to submit review" }, { status: 500 });
  }
}
