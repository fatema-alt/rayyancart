import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminGuard";
import { logAdminAction } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req, ["SUPER_ADMIN", "MANAGER"]);
  if (auth.errorResponse) return auth.errorResponse;

  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ success: true, coupons });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req, ["SUPER_ADMIN", "MANAGER"]);
  if (auth.errorResponse) return auth.errorResponse;
  const admin = auth.admin;

  try {
    const body = await req.json();
    const code = String(body.code || "").trim().toUpperCase();
    const discountType = body.discountType === "FIXED" ? "FIXED" : "PERCENTAGE";
    const discountValue = Number(body.discountValue);
    if (!code || !Number.isFinite(discountValue) || discountValue <= 0) {
      return NextResponse.json({ error: "Valid coupon code and positive discount value required" }, { status: 400 });
    }
    if (discountType === "PERCENTAGE" && discountValue > 100) {
      return NextResponse.json({ error: "Percentage discount cannot exceed 100%" }, { status: 400 });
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
  const auth = await requireAdmin(req, ["SUPER_ADMIN", "MANAGER"]);
  if (auth.errorResponse) return auth.errorResponse;

  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Coupon ID required" }, { status: 400 });

  await prisma.coupon.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
