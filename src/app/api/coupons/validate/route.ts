import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rateLimit";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const rl = checkRateLimit(`coupon_check:${ip}`, 20, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json({ valid: false, message: "অনুগ্রহ করে কিছুক্ষণ পর চেষ্টা করুন।" }, { status: 429 });
    }

    const { code, subtotal } = await req.json();
    const cleanCode = String(code || "").trim().toUpperCase();
    const orderSubtotal = Math.max(0, Number(subtotal) || 0);

    if (!cleanCode) {
      return NextResponse.json({ valid: false, message: "অনুগ্রহ করে কুপন কোড লিখুন।" }, { status: 400 });
    }

    const coupon = await prisma.coupon.findUnique({ where: { code: cleanCode } });
    if (!coupon || !coupon.isActive) {
      return NextResponse.json({ valid: false, message: "কুপন কোডটি সঠিক নয় বা মেয়াদ শেষ।" }, { status: 404 });
    }

    const now = new Date();
    if (coupon.startsAt && now < coupon.startsAt) {
      return NextResponse.json({ valid: false, message: "এই কুপনটি এখনো শুরু হয়নি।" }, { status: 400 });
    }
    if (coupon.expiresAt && now > coupon.expiresAt) {
      return NextResponse.json({ valid: false, message: "এই কুপনটির মেয়াদ শেষ হয়ে গেছে।" }, { status: 400 });
    }
    if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
      return NextResponse.json({ valid: false, message: "কুপন ব্যবহারের সীমা শেষ হয়ে গেছে।" }, { status: 400 });
    }
    if (orderSubtotal < coupon.minOrderAmount) {
      return NextResponse.json(
        { valid: false, message: `এই কুপনের জন্য ন্যূনতম অর্ডার ৳${coupon.minOrderAmount} হতে হবে।` },
        { status: 400 }
      );
    }

    let discountAmount =
      coupon.discountType === "PERCENTAGE"
        ? Math.round((orderSubtotal * coupon.discountValue) / 100)
        : Math.round(coupon.discountValue);

    if (coupon.maxDiscountAmount !== null && discountAmount > coupon.maxDiscountAmount) {
      discountAmount = Math.round(coupon.maxDiscountAmount);
    }
    discountAmount = Math.min(orderSubtotal, Math.max(0, discountAmount));

    return NextResponse.json({
      valid: true,
      code: coupon.code,
      title: coupon.title,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discountAmount,
      message: `কুপন ${coupon.code} সফলভাবে প্রয়োগ হয়েছে (৳${discountAmount} ছাড়)!`,
    });
  } catch (err: any) {
    console.error("Coupon validate error:", err);
    return NextResponse.json({ valid: false, message: "কুপন যাচাই করতে সমস্যা হয়েছে।" }, { status: 500 });
  }
}
