import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPrivateIntegrationSecrets } from "@/lib/settingsStore";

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

  if (status !== "success" || !paymentID) {
    await prisma.paymentTransaction.updateMany({
      where: { orderId, gateway: "BKASH", gatewayTxId: paymentID || undefined },
      data: { status: "FAILED" },
    });
    return NextResponse.redirect(new URL(`/checkout?payment_failed=1`, req.url));
  }

  try {
    const secrets = await getPrivateIntegrationSecrets();
    const appKey = secrets["bkash_app_key"] || process.env.BKASH_APP_KEY;
    const appSecret = secrets["bkash_secret"] || secrets["bkash_app_secret"] || process.env.BKASH_APP_SECRET;
    const username = secrets["bkash_username"] || process.env.BKASH_USERNAME;
    const password = secrets["bkash_password"] || process.env.BKASH_PASSWORD;
    const baseUrl = process.env.BKASH_BASE_URL || "https://tokenized.pay.bka.sh/v1.2.0-beta";

    if (appKey && appSecret && username && password) {
      const tokenRes = await fetch(`${baseUrl}/tokenized/checkout/token/grant`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json", username, password },
        body: JSON.stringify({ app_key: appKey, app_secret: appSecret }),
      });
      const tokenData = await tokenRes.json();

      if (tokenData.id_token) {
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

        if (execData.transactionStatus === "Completed") {
          await prisma.paymentTransaction.updateMany({
            where: { orderId, gateway: "BKASH", gatewayTxId: paymentID },
            data: { status: "PAID", rawResponse: JSON.stringify(execData) },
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
      }
    }
  } catch (err) {
    console.error("[bKash Callback Error]", err);
  }

  return NextResponse.redirect(
    new URL(`/order-success/${order.id}?token=${order.publicToken || ""}`, req.url)
  );
}
