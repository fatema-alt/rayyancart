import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminGuard";

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req, ["SUPER_ADMIN", "MANAGER", "SUPPORT"]);
  if (auth.errorResponse) return auth.errorResponse;

  const reviews = await prisma.review.findMany({
    include: { product: { select: { name: true, slug: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json({ success: true, reviews });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin(req, ["SUPER_ADMIN", "MANAGER", "SUPPORT"]);
  if (auth.errorResponse) return auth.errorResponse;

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
  const auth = await requireAdmin(req, ["SUPER_ADMIN", "MANAGER", "SUPPORT"]);
  if (auth.errorResponse) return auth.errorResponse;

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
