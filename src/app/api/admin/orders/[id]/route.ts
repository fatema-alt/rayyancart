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

const ALLOWED_PAYMENT_STATUSES = new Set([
  "PENDING",
  "ADVANCE_PAID",
  "FULLY_PAID",
  "FAILED",
  "REFUNDED",
]);

const RESTOCK_STATUSES = new Set(["CANCELLED", "RETURNED"]);

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAdmin(req, ["SUPER_ADMIN", "MANAGER", "SUPPORT", "DISPATCH"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const { orderStatus, paymentStatus, courierName, courierTrackingCode, notes } = body;

    if (orderStatus && !ALLOWED_ORDER_STATUSES.has(orderStatus)) {
      return NextResponse.json({ error: "Invalid orderStatus value" }, { status: 400 });
    }
    if (paymentStatus && !ALLOWED_PAYMENT_STATUSES.has(paymentStatus)) {
      return NextResponse.json({ error: "Invalid paymentStatus value" }, { status: 400 });
    }

    let restocked = false;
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
        restocked = true;
      }

      return tx.order.update({
        where: { id: params.id },
        data: {
          orderStatus: orderStatus || undefined,
          paymentStatus: paymentStatus || undefined,
          courierName:
            courierName !== undefined
              ? String(courierName).trim().slice(0, 80) || null
              : undefined,
          courierTrackingCode:
            courierTrackingCode !== undefined
              ? String(courierTrackingCode).trim().slice(0, 120) || null
              : undefined,
          notes:
            notes !== undefined ? String(notes).trim().slice(0, 500) || null : undefined,
        },
        include: {
          items: true,
          transactions: { orderBy: { createdAt: "desc" } },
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
        paymentStatus: updated.paymentStatus,
        courierName: updated.courierName,
        courierTrackingCode: updated.courierTrackingCode,
        restocked,
      },
    });

    return NextResponse.json({ success: true, order: updated, restocked });
  } catch (error: any) {
    console.error("Admin order update error:", error);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}
