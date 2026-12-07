import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminGuard";
import { dispatchToSteadfast, dispatchToPathao } from "@/lib/courier";
import { logAdminAction } from "@/lib/audit";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAdmin(req, ["SUPER_ADMIN", "MANAGER", "SUPPORT", "DISPATCH"]);
  if (auth.errorResponse) return auth.errorResponse;
  const admin = auth.admin;

  try {
    const body = await req.json().catch(() => ({}));
    const courier = String(body?.courier || "STEADFAST").trim().toUpperCase();

    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: { items: true },
    });
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const result =
      courier === "PATHAO"
        ? await dispatchToPathao({
            orderNumber: order.orderNumber,
            customerName: order.customerName,
            customerPhone: order.customerPhone,
            address: order.address,
            destination: order.destination,
            dueAmount: order.dueAmount,
            notes: order.notes,
            itemCount: order.items.reduce((s, it) => s + (it.quantity || 1), 0),
          })
        : await dispatchToSteadfast({
            orderNumber: order.orderNumber,
            customerName: order.customerName,
            customerPhone: order.customerPhone,
            address: order.address,
            dueAmount: order.dueAmount,
            notes: order.notes,
          });

    if (!result.success) {
      return NextResponse.json({ success: false, message: result.message }, { status: 400 });
    }

    const updated = await prisma.order.update({
      where: { id: order.id },
      data: {
        courierName: courier === "PATHAO" ? "PATHAO" : "STEADFAST",
        courierConsignmentId: result.consignmentId,
        courierTrackingCode: result.trackingCode,
        courierStatus: result.status,
        courierPayload: JSON.stringify(result.raw),
        orderStatus: "DISPATCHED",
      },
      include: {
        items: true,
        transactions: { orderBy: { createdAt: "desc" } },
      },
    });

    await logAdminAction({
      adminUsername: admin.username,
      action: "DISPATCH_COURIER",
      entityType: "Order",
      entityId: order.id,
      details: {
        courier: updated.courierName,
        trackingCode: result.trackingCode,
        consignmentId: result.consignmentId,
      },
    });

    return NextResponse.json({ success: true, order: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
