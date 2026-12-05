import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminToken } from "@/lib/auth";
import { logAdminAction } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const admin = await verifyAdminToken(req.cookies.get("rayyan_admin_auth")?.value);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ success: true, coupons });
}

export async function POST(req: NextRequest) {
  const admin = await verifyAdminToken(req.cookies.get("rayyan_admin_auth")?.value);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const code = String(body.code || "").trim().toUpperCase();
    if (!code || body.discountValue === undefined) {
      return NextResponse.json({ error: "Coupon code and discount value required" }, { status: 400 });
    }

    const coupon = await prisma.coupon.create({
      data: {
        code,
        title: body.title ? String(body.title).trim() : null,
        discountType: body.discountType === "FIXED" ? "FIXED" : "PERCENTAGE",
        discountValue: Number(body.discountValue),
        minOrderAmount: Number(body.minOrderAmount) || 0,
        maxDiscountAmount: body.maxDiscountAmount ? Number(body.maxDiscountAmount) : null,
        usageLimit: body.usageLimit ? Number(body.usageLimit) : null,
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
        isActive: body.isActive !== false,
      },
    });

    await logAdminAction({
      adminUsername: admin.username,
      action: "CREATE_COUPON",
      entityType: "Coupon",
      entityId: coupon.id,
      details: { code: coupon.code },
    });

    return NextResponse.json({ success: true, coupon });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const admin = await verifyAdminToken(req.cookies.get("rayyan_admin_auth")?.value);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Coupon ID required" }, { status: 400 });

  await prisma.coupon.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
