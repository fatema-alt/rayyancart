import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminGuard";
import { restoreOrderInventoryTx } from "@/lib/orderLifecycle";
import { logAdminAction } from "@/lib/audit";

const ALLOWED_ORDER_STATUSES = new Set([
  "PENDING_PAYMENT",
  "CONFIRMED",
  "PROCESSING",
  "DISPATCHED",
  "IN_TRANSIT",
  "DELIVERED",
  "CANCELLED",
  "RETURNED",
]);

const RESTOCK_STATUSES = new Set(["CANCELLED", "RETURNED"]);

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAdmin(req, ["SUPER_ADMIN", "MANAGER", "SUPPORT"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const { orderStatus, courierName, courierTrackingCode } = body;

    if (orderStatus && !ALLOWED_ORDER_STATUSES.has(orderStatus)) {
      return NextResponse.json({ error: "Invalid orderStatus value" }, { status: 400 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({
        where: { id: params.id },
        include: { items: true },
      });
      if (!existing) {
        return null;
      }

      const nextStatus = orderStatus || existing.orderStatus;
      const shouldRestock =
        RESTOCK_STATUSES.has(nextStatus) && !RESTOCK_STATUSES.has(existing.orderStatus);

      if (shouldRestock) {
        await restoreOrderInventoryTx(tx, existing);
      }

      return tx.order.update({
        where: { id: params.id },
        data: {
          orderStatus: orderStatus || undefined,
          courierName: courierName ? String(courierName).trim().slice(0, 80) : undefined,
          courierTrackingCode: courierTrackingCode
            ? String(courierTrackingCode).trim().slice(0, 120)
            : undefined,
        },
      });
    });

    if (!updated) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    await logAdminAction({
      adminUsername: auth.admin.username,
      action: "UPDATE_ORDER",
      entityType: "Order",
      entityId: updated.id,
      details: {
        orderStatus: updated.orderStatus,
        courierName: updated.courierName,
        courierTrackingCode: updated.courierTrackingCode,
      },
    });

    return NextResponse.json({ success: true, order: updated });
  } catch (error: any) {
    console.error("Admin order update error:", error);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}
