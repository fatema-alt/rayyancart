import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminGuard";

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req, ["SUPER_ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const entityType = searchParams.get("entityType");
    const search = searchParams.get("search")?.trim();
    const limitParam = Number(searchParams.get("limit") || "150");
    const take = Number.isFinite(limitParam) ? Math.min(Math.max(10, Math.floor(limitParam)), 300) : 150;

    const where: any = {};
    if (entityType && entityType !== "ALL") {
      where.entityType = entityType;
    }
    if (search) {
      where.OR = [
        { adminUsername: { contains: search, mode: "insensitive" } },
        { action: { contains: search, mode: "insensitive" } },
        { entityId: { contains: search, mode: "insensitive" } },
        { details: { contains: search, mode: "insensitive" } },
      ];
    }

    const logs = await prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take,
    });

    return NextResponse.json({ success: true, logs });
  } catch (err: any) {
    console.error("Audit log fetch error:", err);
    return NextResponse.json({ error: "Failed to load audit logs" }, { status: 500 });
  }
}
