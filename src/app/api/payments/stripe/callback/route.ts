import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPrivateIntegrationSecrets } from "@/lib/settingsStore";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get("session_id");
  const orderId = searchParams.get("orderId");

  if (!sessionId || !orderId) {
    return NextResponse.redirect(new URL("/checkout?error=missing_session", req.url));
  }

  try {
    const secrets = await getPrivateIntegrationSecrets();
    const stripeKey = secrets["stripe_secret_key"] || process.env.STRIPE_SECRET_KEY;
    if (!stripeKey) {
      return NextResponse.redirect(new URL(`/order-success/${orderId}`, req.url));
    }

    const res = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
      headers: { Authorization: `Bearer ${stripeKey}` },
    });
    const session = await res.json();

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) {
      return NextResponse.redirect(new URL("/checkout?error=order_not_found", req.url));
    }

    if (res.ok && session.payment_status === "paid") {
      await prisma.paymentTransaction.updateMany({
        where: { orderId, gateway: "STRIPE", gatewayTxId: sessionId },
        data: { status: "PAID", rawResponse: JSON.stringify({ payment_status: session.payment_status }) },
      });

      const isPartial = order.dueAmount > 0;
      await prisma.order.update({
        where: { id: orderId },
        data: {
          paymentStatus: isPartial ? "ADVANCE_PAID" : "FULLY_PAID",
          orderStatus: "CONFIRMED",
        },
      });
    }

    return NextResponse.redirect(
      new URL(`/order-success/${order.id}?token=${order.publicToken || ""}`, req.url)
    );
  } catch (err) {
    console.error("[Stripe Callback Error]", err);
    return NextResponse.redirect(new URL(`/order-success/${orderId}`, req.url));
  }
}
