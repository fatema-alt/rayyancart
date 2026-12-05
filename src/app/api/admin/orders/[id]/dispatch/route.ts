import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminToken } from "@/lib/auth";
import { dispatchToSteadfast } from "@/lib/courier";
import { logAdminAction } from "@/lib/audit";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = await verifyAdminToken(req.cookies.get("rayyan_admin_auth")?.value);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const order = await prisma.order.findUnique({ where: { id: params.id } });
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const result = await dispatchToSteadfast({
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
        courierName: "STEADFAST",
        courierConsignmentId: result.consignmentId,
        courierTrackingCode: result.trackingCode,
        courierStatus: result.status,
        courierPayload: JSON.stringify(result.raw),
        orderStatus: "DISPATCHED",
      },
    });

    await logAdminAction({
      adminUsername: admin.username,
      action: "DISPATCH_COURIER",
      entityType: "Order",
      entityId: order.id,
      details: { trackingCode: result.trackingCode, consignmentId: result.consignmentId },
    });

    return NextResponse.json({ success: true, order: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
