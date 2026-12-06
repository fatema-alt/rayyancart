import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getPrivateIntegrationSecrets } from "@/lib/settingsStore";
import { markOrderPaid, cancelFailedPaymentOrder } from "@/lib/orderLifecycle";

function verifyStripeSignature(payload: string, sigHeader: string, webhookSecret: string): boolean {
  const parts = sigHeader.split(",").reduce<Record<string, string[]>>((acc, item) => {
    const [k, v] = item.split("=");
    if (k && v) {
      acc[k.trim()] = acc[k.trim()] || [];
      acc[k.trim()].push(v.trim());
    }
    return acc;
  }, {});

  const timestamp = parts["t"]?.[0];
  const signatures = parts["v1"] || [];
  if (!timestamp || signatures.length === 0) return false;

  const tsNum = Number(timestamp);
  if (!Number.isFinite(tsNum) || Math.abs(Math.floor(Date.now() / 1000) - tsNum) > 300) {
    return false;
  }

  const signedPayload = `${timestamp}.${payload}`;
  const expectedSig = crypto
    .createHmac("sha256", webhookSecret)
    .update(signedPayload, "utf8")
    .digest("hex");

  const expectedBuf = Buffer.from(expectedSig, "hex");
  return signatures.some((sig) => {
    try {
      const providedBuf = Buffer.from(sig, "hex");
      return providedBuf.length === expectedBuf.length && crypto.timingSafeEqual(providedBuf, expectedBuf);
    } catch {
      return false;
    }
  });
}

export async function POST(req: NextRequest) {
  try {
    const sigHeader = req.headers.get("stripe-signature");
    if (!sigHeader) {
      return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
    }

    const rawBody = await req.text();
    const secrets = await getPrivateIntegrationSecrets();
    const webhookSecret = secrets["stripe_webhook_secret"] || process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret || webhookSecret.includes("••••")) {
      return NextResponse.json({ error: "Stripe webhook secret not configured" }, { status: 500 });
    }

    if (!verifyStripeSignature(rawBody, sigHeader, webhookSecret)) {
      return NextResponse.json({ error: "Invalid Stripe signature" }, { status: 400 });
    }

    const event = JSON.parse(rawBody);
    const obj = event?.data?.object;
    const orderId = obj?.metadata?.orderId;

    if (!orderId) {
      return NextResponse.json({ received: true });
    }

    if (event.type === "checkout.session.completed" && obj.payment_status === "paid") {
      await markOrderPaid({
        orderId,
        gateway: "STRIPE",
        gatewayTxId: obj.id,
        rawResponse: {
          eventId: event.id,
          type: event.type,
          payment_status: obj.payment_status,
          amount_total: obj.amount_total,
        },
        sourceUrl: `${req.nextUrl.origin}/checkout`,
      });
    } else if (event.type === "checkout.session.expired" || event.type === "checkout.session.async_payment_failed") {
      await cancelFailedPaymentOrder({
        orderId,
        gateway: "STRIPE",
        gatewayTxId: obj.id,
        rawResponse: { eventId: event.id, type: event.type },
      });
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("[Stripe Webhook Error]", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 400 });
  }
}
