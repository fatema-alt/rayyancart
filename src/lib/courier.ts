import { getPrivateIntegrationSecrets } from "@/lib/settingsStore";

export async function dispatchToSteadfast(order: {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  address: string;
  dueAmount: number;
  notes?: string | null;
}) {
  const secrets = await getPrivateIntegrationSecrets();
  const apiKey = secrets["steadfast_api_key"] || process.env.STEADFAST_API_KEY;
  const secretKey = secrets["steadfast_secret"] || process.env.STEADFAST_SECRET_KEY;

  if (!apiKey || !secretKey) {
    return {
      success: false,
      notConfigured: true,
      message: "Steadfast API Key & Secret are not configured in Admin Settings -> Courier APIs.",
    };
  }

  const res = await fetch("https://portal.packzy.com/api/v1/create_order", {
    method: "POST",
    headers: {
      "Api-Key": apiKey,
      "Secret-Key": secretKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      invoice: order.orderNumber,
      recipient_name: order.customerName,
      recipient_phone: order.customerPhone,
      recipient_address: order.address,
      cod_amount: Math.max(0, Math.round(order.dueAmount)),
      note: order.notes || "Handle with care",
    }),
  });

  const data = await res.json();
  if (!res.ok || data.status !== 200 || !data.consignment) {
    return {
      success: false,
      message: data.message || "Steadfast API rejected consignment",
      raw: data,
    };
  }

  return {
    success: true,
    consignmentId: String(data.consignment.consignment_id),
    trackingCode: String(data.consignment.tracking_code),
    status: String(data.consignment.status || "in_review"),
    raw: data,
  };
}
