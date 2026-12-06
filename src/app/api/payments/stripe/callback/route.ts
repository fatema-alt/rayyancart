import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPrivateIntegrationSecrets } from "@/lib/settingsStore";
import { markOrderPaid, cancelFailedPaymentOrder } from "@/lib/orderLifecycle";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get("session_id");
  const orderId = searchParams.get("orderId");

  if (!sessionId || !orderId) {
    return NextResponse.redirect(new URL("/checkout?error=missing_session", req.url));
  }

  try {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) {
      return NextResponse.redirect(new URL("/checkout?error=order_not_found", req.url));
    }

    if (order.paymentStatus === "FULLY_PAID" || (order.dueAmount > 0 && order.paymentStatus === "ADVANCE_PAID")) {
      return NextResponse.redirect(
        new URL(`/order-success/${order.id}?token=${order.publicToken || ""}`, req.url)
      );
    }

    const secrets = await getPrivateIntegrationSecrets();
    const stripeKey = secrets["stripe_secret_key"] || process.env.STRIPE_SECRET_KEY;
    if (!stripeKey || stripeKey.includes("••••")) {
      return NextResponse.redirect(new URL("/checkout?payment_failed=1", req.url));
    }

    const res = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
      headers: { Authorization: `Bearer ${stripeKey}` },
    });
    const session = await res.json();

    const metadataMatches = session.metadata?.orderId === order.id;

    if (res.ok && session.payment_status === "paid" && metadataMatches) {
      await markOrderPaid({
        orderId: order.id,
        gateway: "STRIPE",
        gatewayTxId: sessionId,
        rawResponse: {
          id: session.id,
          payment_status: session.payment_status,
          amount_total: session.amount_total,
          currency: session.currency,
        },
        sourceUrl: `${req.nextUrl.origin}/checkout`,
      });

      return NextResponse.redirect(
        new URL(`/order-success/${order.id}?token=${order.publicToken || ""}`, req.url)
      );
    }

    if (session.status === "expired" || session.payment_status === "unpaid") {
      await cancelFailedPaymentOrder({
        orderId: order.id,
        gateway: "STRIPE",
        gatewayTxId: sessionId,
        rawResponse: { status: session.status, payment_status: session.payment_status },
      });
    }

    return NextResponse.redirect(new URL("/checkout?payment_failed=1", req.url));
  } catch (err) {
    console.error("[Stripe Callback Error]", err);
    return NextResponse.redirect(new URL("/checkout?payment_failed=1", req.url));
  }
}
