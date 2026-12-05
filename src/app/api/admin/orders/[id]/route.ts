import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminToken } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Defense-in-depth admin session check
    const authCookie = req.cookies.get("rayyan_admin_auth")?.value;
    const admin = await verifyAdminToken(authCookie);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const body = await req.json();
    const { orderStatus, courierName, courierTrackingCode } = body;

    const updated = await prisma.order.update({
      where: { id: params.id },
      data: {
        orderStatus: orderStatus || undefined,
        courierName: courierName || undefined,
        courierTrackingCode: courierTrackingCode || undefined,
      },
    });

    return NextResponse.json({ success: true, order: updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
