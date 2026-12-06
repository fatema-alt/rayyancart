import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { sendMetaCAPIEvent } from "@/lib/capi";

type TxClient = Prisma.TransactionClient;

/**
 * Restores product, variant, and coupon inventory inside an active Prisma transaction.
 */
export async function restoreOrderInventoryTx(
  tx: TxClient,
  order: {
    couponCode: string | null;
    items: Array<{ productId: string | null; variantId: string | null; quantity: number }>;
  }
) {
  for (const item of order.items) {
    if (item.productId && item.quantity > 0) {
      await tx.product.updateMany({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity } },
      });
    }
    if (item.variantId && item.quantity > 0) {
      await tx.productVariant.updateMany({
        where: { id: item.variantId },
        data: { stock: { increment: item.quantity } },
      });
    }
  }

  if (order.couponCode) {
    await tx.coupon.updateMany({
      where: { code: order.couponCode, usedCount: { gt: 0 } },
      data: { usedCount: { decrement: 1 } },
    });
  }
}

/**
 * Idempotently marks an online-gateway order as paid and dispatches Meta CAPI Purchase once.
 */
export async function markOrderPaid(params: {
  orderId: string;
  gateway: "STRIPE" | "BKASH";
  gatewayTxId: string;
  rawResponse?: unknown;
  sourceUrl?: string;
}) {
  const { orderId, gateway, gatewayTxId, rawResponse, sourceUrl } = params;

  const result = await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!order) {
      return { ok: false as const, reason: "ORDER_NOT_FOUND" as const };
    }

    const expectedPaidStatus = order.dueAmount > 0 ? "ADVANCE_PAID" : "FULLY_PAID";
    const alreadyPaid =
      order.paymentStatus === "FULLY_PAID" ||
      (order.dueAmount > 0 && order.paymentStatus === "ADVANCE_PAID");

    await tx.paymentTransaction.updateMany({
      where: {
        orderId: order.id,
        gateway,
        gatewayTxId,
        status: { not: "PAID" },
      },
      data: {
        status: "PAID",
        rawResponse: rawResponse !== undefined ? JSON.stringify(rawResponse) : undefined,
      },
    });

    if (alreadyPaid) {
      return { ok: true as const, alreadyPaid: true, order };
    }

    const updatedOrder = await tx.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: expectedPaidStatus,
        orderStatus: order.orderStatus === "PENDING_PAYMENT" ? "CONFIRMED" : order.orderStatus,
      },
    });

    return { ok: true as const, alreadyPaid: false, order: updatedOrder };
  });

  if (result.ok && !result.alreadyPaid) {
    sendMetaCAPIEvent({
      eventName: "Purchase",
      eventId: result.order.id,
      userEmail: result.order.customerEmail || undefined,
      userPhone: result.order.customerPhone,
      sourceUrl: sourceUrl || "/checkout",
      value: result.order.totalAmount,
      currency: "BDT",
    }).catch((err) => console.error("[Meta CAPI Purchase Error]", err));
  }

  return result;
}

/**
 * Idempotently cancels an unpaid PENDING_PAYMENT order and restores reserved stock & coupon usage.
 */
export async function cancelFailedPaymentOrder(params: {
  orderId: string;
  gateway: "STRIPE" | "BKASH";
  gatewayTxId?: string | null;
  rawResponse?: unknown;
}) {
  const { orderId, gateway, gatewayTxId, rawResponse } = params;

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!order) return { ok: false as const };

    await tx.paymentTransaction.updateMany({
      where: {
        orderId: order.id,
        gateway,
        ...(gatewayTxId ? { gatewayTxId } : {}),
        status: { not: "PAID" },
      },
      data: {
        status: "FAILED",
        rawResponse: rawResponse !== undefined ? JSON.stringify(rawResponse) : undefined,
      },
    });

    if (order.orderStatus === "PENDING_PAYMENT" && order.paymentStatus === "PENDING") {
      await tx.order.update({
        where: { id: order.id },
        data: {
          orderStatus: "CANCELLED",
          paymentStatus: "FAILED",
        },
      });
      await restoreOrderInventoryTx(tx, order);
    }

    return { ok: true as const };
  });
}
