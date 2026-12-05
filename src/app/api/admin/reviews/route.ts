import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminToken } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const admin = await verifyAdminToken(req.cookies.get("rayyan_admin_auth")?.value);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const reviews = await prisma.review.findMany({
    include: { product: { select: { name: true, slug: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json({ success: true, reviews });
}

export async function PATCH(req: NextRequest) {
  const admin = await verifyAdminToken(req.cookies.get("rayyan_admin_auth")?.value);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, status } = await req.json();
  if (!id || !["APPROVED", "PENDING", "REJECTED"].includes(status)) {
    return NextResponse.json({ error: "Valid review ID and status required" }, { status: 400 });
  }

  const updated = await prisma.review.update({
    where: { id },
    data: { status },
  });

  const agg = await prisma.review.aggregate({
    where: { productId: updated.productId, status: "APPROVED" },
    _avg: { rating: true },
    _count: { _all: true },
  });

  await prisma.product.update({
    where: { id: updated.productId },
    data: {
      ratingAvg: Math.round((agg._avg.rating || 0) * 10) / 10,
      reviewCount: agg._count._all,
    },
  });

  return NextResponse.json({ success: true, review: updated });
}

export async function DELETE(req: NextRequest) {
  const admin = await verifyAdminToken(req.cookies.get("rayyan_admin_auth")?.value);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Review ID required" }, { status: 400 });

  const existing = await prisma.review.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.review.delete({ where: { id } });

  const agg = await prisma.review.aggregate({
    where: { productId: existing.productId, status: "APPROVED" },
    _avg: { rating: true },
    _count: { _all: true },
  });
  await prisma.product.update({
    where: { id: existing.productId },
    data: {
      ratingAvg: Math.round((agg._avg.rating || 0) * 10) / 10,
      reviewCount: agg._count._all,
    },
  });

  return NextResponse.json({ success: true });
}
