import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPrivateIntegrationSecrets } from "@/lib/settingsStore";
import { markOrderPaid, cancelFailedPaymentOrder } from "@/lib/orderLifecycle";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const paymentID = searchParams.get("paymentID");
  const status = searchParams.get("status");
  const orderId = searchParams.get("orderId");

  if (!orderId) {
    return NextResponse.redirect(new URL("/checkout?error=missing_order", req.url));
  }

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    return NextResponse.redirect(new URL("/checkout?error=order_not_found", req.url));
  }

  // If already paid (e.g. duplicate callback hit), redirect straight to order success
  if (order.paymentStatus === "FULLY_PAID" || (order.dueAmount > 0 && order.paymentStatus === "ADVANCE_PAID")) {
    return NextResponse.redirect(
      new URL(`/order-success/${order.id}?token=${order.publicToken || ""}`, req.url)
    );
  }

  if (status !== "success" || !paymentID) {
    await cancelFailedPaymentOrder({
      orderId,
      gateway: "BKASH",
      gatewayTxId: paymentID,
      rawResponse: { status, paymentID },
    });
    return NextResponse.redirect(new URL("/checkout?payment_failed=1", req.url));
  }

  // Verify the paymentID belongs to this order's initiated transaction
  const initiatedTx = await prisma.paymentTransaction.findFirst({
    where: { orderId, gateway: "BKASH", gatewayTxId: paymentID },
  });
  if (!initiatedTx) {
    return NextResponse.redirect(new URL("/checkout?error=invalid_payment_reference", req.url));
  }

  try {
    const secrets = await getPrivateIntegrationSecrets();
    const appKey = secrets["bkash_app_key"] || process.env.BKASH_APP_KEY;
    const appSecret = secrets["bkash_secret"] || secrets["bkash_app_secret"] || process.env.BKASH_APP_SECRET;
    const username = secrets["bkash_username"] || process.env.BKASH_USERNAME;
    const password = secrets["bkash_password"] || process.env.BKASH_PASSWORD;
    const baseUrl = process.env.BKASH_BASE_URL || "https://tokenized.pay.bka.sh/v1.2.0-beta";

    if (!appKey || !appSecret || !username || !password) {
      await cancelFailedPaymentOrder({
        orderId,
        gateway: "BKASH",
        gatewayTxId: paymentID,
        rawResponse: { error: "BKASH_CREDENTIALS_MISSING" },
      });
      return NextResponse.redirect(new URL("/checkout?payment_failed=1", req.url));
    }

    const tokenRes = await fetch(`${baseUrl}/tokenized/checkout/token/grant`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", username, password },
      body: JSON.stringify({ app_key: appKey, app_secret: appSecret }),
    });
    const tokenData = await tokenRes.json();

    if (!tokenData.id_token) {
      await cancelFailedPaymentOrder({
        orderId,
        gateway: "BKASH",
        gatewayTxId: paymentID,
        rawResponse: tokenData,
      });
      return NextResponse.redirect(new URL("/checkout?payment_failed=1", req.url));
    }

    const execRes = await fetch(`${baseUrl}/tokenized/checkout/execute`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: tokenData.id_token,
        "X-APP-Key": appKey,
      },
      body: JSON.stringify({ paymentID }),
    });
    const execData = await execRes.json();

    const expectedAmount = Math.round(order.advanceAmount > 0 ? order.advanceAmount : order.totalAmount);
    const paidAmount = Math.round(Number(execData.amount) || 0);
    const invoiceMatches =
      !execData.merchantInvoiceNumber || execData.merchantInvoiceNumber === order.orderNumber;

    if (execData.transactionStatus === "Completed" && invoiceMatches && paidAmount >= expectedAmount) {
      await markOrderPaid({
        orderId: order.id,
        gateway: "BKASH",
        gatewayTxId: paymentID,
        rawResponse: execData,
        sourceUrl: `${req.nextUrl.origin}/checkout`,
      });

      return NextResponse.redirect(
        new URL(`/order-success/${order.id}?token=${order.publicToken || ""}`, req.url)
      );
    }

    await cancelFailedPaymentOrder({
      orderId: order.id,
      gateway: "BKASH",
      gatewayTxId: paymentID,
      rawResponse: execData,
    });
    return NextResponse.redirect(new URL("/checkout?payment_failed=1", req.url));
  } catch (err) {
    console.error("[bKash Callback Error]", err);
    await cancelFailedPaymentOrder({
      orderId: order.id,
      gateway: "BKASH",
      gatewayTxId: paymentID,
    }).catch(() => {});
    return NextResponse.redirect(new URL("/checkout?payment_failed=1", req.url));
  }
}
