import { prisma } from "@/lib/prisma";
import { getPrivateIntegrationSecrets } from "@/lib/settingsStore";

export async function initiatePaymentGateway(params: {
  order: {
    id: string;
    orderNumber: string;
    publicToken: string | null;
    advanceAmount: number;
    totalAmount: number;
    currencyCode: string;
    exchangeRate: number;
    customerName: string;
    customerPhone: string;
    paymentMode: string;
  };
  origin: string;
}): Promise<{ redirectUrl: string | null; gateway: string; initiated: boolean }> {
  const { order, origin } = params;
  const secrets = await getPrivateIntegrationSecrets();
  const successUrl = `${origin}/order-success/${order.id}?token=${order.publicToken || ""}`;

  // 1. STRIPE CHECKOUT SESSION
  if (order.paymentMode === "STRIPE") {
    const stripeKey = secrets["stripe_secret_key"] || process.env.STRIPE_SECRET_KEY;
    if (stripeKey && !stripeKey.includes("••••")) {
      try {
        const payBdt = order.advanceAmount > 0 ? order.advanceAmount : order.totalAmount;
        const rate = order.exchangeRate || 1;
        const chargeCurrency = order.currencyCode && order.currencyCode !== "BDT" ? order.currencyCode.toLowerCase() : "usd";
        const effectiveRate = order.currencyCode && order.currencyCode !== "BDT" ? rate : 120;
        const unitAmountMinor = Math.max(50, Math.round((payBdt / effectiveRate) * 100));

        const form = new URLSearchParams();
        form.append("mode", "payment");
        form.append("success_url", `${origin}/api/payments/stripe/callback?session_id={CHECKOUT_SESSION_ID}&orderId=${order.id}`);
        form.append("cancel_url", `${origin}/checkout?cancelled=1`);
        form.append("line_items[0][price_data][currency]", chargeCurrency);
        form.append("line_items[0][price_data][unit_amount]", String(unitAmountMinor));
        form.append("line_items[0][price_data][product_data][name]", `Order ${order.orderNumber}`);
        form.append("line_items[0][quantity]", "1");
        form.append("metadata[orderId]", order.id);
        form.append("metadata[orderNumber]", order.orderNumber);

        const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${stripeKey}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: form.toString(),
        });
        const data = await res.json();

        if (res.ok && data.url) {
          await prisma.paymentTransaction.create({
            data: {
              orderId: order.id,
              gateway: "STRIPE",
              gatewayTxId: data.id,
              amount: payBdt,
              currency: chargeCurrency.toUpperCase(),
              status: "INITIATED",
              rawResponse: JSON.stringify({ id: data.id }),
            },
          });
          return { redirectUrl: data.url, gateway: "STRIPE", initiated: true };
        }
      } catch (err) {
        console.error("[Stripe Init Error]", err);
      }
    }
    return { redirectUrl: null, gateway: "STRIPE", initiated: false };
  }

  // 2. BKASH TOKENIZED CHECKOUT
  if (order.paymentMode === "BKASH") {
    const appKey = secrets["bkash_app_key"] || process.env.BKASH_APP_KEY;
    const appSecret = secrets["bkash_secret"] || secrets["bkash_app_secret"] || process.env.BKASH_APP_SECRET;
    const username = secrets["bkash_username"] || process.env.BKASH_USERNAME;
    const password = secrets["bkash_password"] || process.env.BKASH_PASSWORD;
    const baseUrl = process.env.BKASH_BASE_URL || "https://tokenized.pay.bka.sh/v1.2.0-beta";

    if (appKey && appSecret && username && password) {
      try {
        const tokenRes = await fetch(`${baseUrl}/tokenized/checkout/token/grant`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            username,
            password,
          },
          body: JSON.stringify({ app_key: appKey, app_secret: appSecret }),
        });
        const tokenData = await tokenRes.json();
        if (tokenData.id_token) {
          const payAmount = order.advanceAmount > 0 ? order.advanceAmount : order.totalAmount;
          const createRes = await fetch(`${baseUrl}/tokenized/checkout/create`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
              Authorization: tokenData.id_token,
              "X-APP-Key": appKey,
            },
            body: JSON.stringify({
              mode: "0011",
              payerReference: order.customerPhone,
              callbackURL: `${origin}/api/payments/bkash/callback?orderId=${order.id}`,
              amount: String(Math.round(payAmount)),
              currency: "BDT",
              intent: "sale",
              merchantInvoiceNumber: order.orderNumber,
            }),
          });
          const createData = await createRes.json();
          if (createData.bkashURL && createData.paymentID) {
            await prisma.paymentTransaction.create({
              data: {
                orderId: order.id,
                gateway: "BKASH",
                gatewayTxId: createData.paymentID,
                amount: payAmount,
                currency: "BDT",
                status: "INITIATED",
                rawResponse: JSON.stringify({ paymentID: createData.paymentID }),
              },
            });
            return { redirectUrl: createData.bkashURL, gateway: "BKASH", initiated: true };
          }
        }
      } catch (err) {
        console.error("[bKash Init Error]", err);
      }
    }
    return { redirectUrl: null, gateway: "BKASH", initiated: false };
  }

  return { redirectUrl: successUrl, gateway: "COD", initiated: false };
}
