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

export async function dispatchToPathao(order: {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  address: string;
  destination?: string;
  dueAmount: number;
  notes?: string | null;
  itemCount?: number;
}) {
  const secrets = await getPrivateIntegrationSecrets();
  const clientId = secrets["pathao_client_id"] || process.env.PATHAO_CLIENT_ID;
  const clientSecret = secrets["pathao_client_secret"] || process.env.PATHAO_CLIENT_SECRET;
  const username = secrets["pathao_username"] || process.env.PATHAO_USERNAME;
  const password = secrets["pathao_password"] || process.env.PATHAO_PASSWORD;

  let storeId = process.env.PATHAO_STORE_ID || "";
  let baseUrl = process.env.PATHAO_BASE_URL || "https://api-hermes.pathao.com";
  try {
    const { prisma } = await import("@/lib/prisma");
    const extra = await prisma.siteSetting.findMany({
      where: { key: { in: ["pathao_store_id", "pathao_base_url"] } },
    });
    for (const row of extra) {
      if (row.key === "pathao_store_id" && row.value.trim()) storeId = row.value.trim();
      if (row.key === "pathao_base_url" && row.value.trim()) baseUrl = row.value.trim().replace(/\/+$/, "");
    }
  } catch {}

  if (!clientId || !clientSecret || !username || !password) {
    return {
      success: false,
      notConfigured: true,
      message: "Pathao Client ID, Secret, Username & Password are not configured in Admin Settings -> Courier APIs.",
    };
  }

  try {
    const tokenRes = await fetch(`${baseUrl}/aladdin/api/v1/issue-token`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: "password",
        username,
        password,
      }),
    });
    const tokenData = await tokenRes.json().catch(() => ({}));
    if (!tokenRes.ok || !tokenData.access_token) {
      return {
        success: false,
        message: tokenData.message || "Pathao authentication failed. Verify Merchant credentials.",
        raw: tokenData,
      };
    }

    const authHeaders = {
      Authorization: `Bearer ${tokenData.access_token}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    };

    // Resolve Store ID dynamically if not explicitly configured
    if (!storeId) {
      const storeRes = await fetch(`${baseUrl}/aladdin/api/v1/stores`, { headers: authHeaders });
      const storeJson = await storeRes.json().catch(() => ({}));
      const stores = storeJson?.data?.data || storeJson?.data || [];
      if (Array.isArray(stores) && stores[0]?.store_id) {
        storeId = String(stores[0].store_id);
      }
    }

    // Resolve recipient city & zone (default to Dhaka if INSIDE_DHAKA or matched from address)
    let recipientCity = 1; // Dhaka
    let recipientZone = 1;
    try {
      const cityRes = await fetch(`${baseUrl}/aladdin/api/v1/city-list`, { headers: authHeaders });
      const cityJson = await cityRes.json().catch(() => ({}));
      const cities: Array<{ city_id: number; city_name: string }> = cityJson?.data?.data || [];
      if (cities.length > 0) {
        const lowerAddr = `${order.destination || ""} ${order.address || ""}`.toLowerCase();
        const matchedCity =
          cities.find((c) => lowerAddr.includes(c.city_name.toLowerCase())) ||
          cities.find((c) => c.city_name.toLowerCase().includes("dhaka")) ||
          cities[0];
        recipientCity = matchedCity.city_id;

        const zoneRes = await fetch(`${baseUrl}/aladdin/api/v1/cities/${recipientCity}/zone-list`, {
          headers: authHeaders,
        });
        const zoneJson = await zoneRes.json().catch(() => ({}));
        const zones: Array<{ zone_id: number; zone_name: string }> = zoneJson?.data?.data || [];
        if (zones.length > 0) {
          const matchedZone = zones.find((z) => lowerAddr.includes(z.zone_name.toLowerCase())) || zones[0];
          recipientZone = matchedZone.zone_id;
        }
      }
    } catch {}

    const digits = order.customerPhone.replace(/[^0-9]/g, "");
    const bdPhone = digits.length >= 10 ? `0${digits.slice(-10)}` : order.customerPhone;

    const orderRes = await fetch(`${baseUrl}/aladdin/api/v1/orders`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        store_id: Number(storeId) || undefined,
        merchant_order_id: order.orderNumber,
        recipient_name: order.customerName,
        recipient_phone: bdPhone,
        recipient_address: order.address,
        recipient_city: recipientCity,
        recipient_zone: recipientZone,
        delivery_type: 48,
        item_type: 2,
        special_instruction: order.notes || "Handle with care",
        item_quantity: Math.max(1, order.itemCount || 1),
        item_weight: 0.5,
        amount_to_collect: Math.max(0, Math.round(order.dueAmount)),
        item_description: `RayyanCart Order ${order.orderNumber}`,
      }),
    });
    const orderData = await orderRes.json().catch(() => ({}));
    const consignmentId = orderData?.data?.consignment_id;
    if (!orderRes.ok || !consignmentId) {
      return {
        success: false,
        message: orderData?.message || "Pathao API rejected order booking",
        raw: orderData,
      };
    }

    return {
      success: true,
      consignmentId: String(consignmentId),
      trackingCode: String(consignmentId),
      status: String(orderData?.data?.order_status || "Pending"),
      raw: orderData,
    };
  } catch (err: any) {
    return {
      success: false,
      message: err?.message || "Pathao API request failed",
    };
  }
}
