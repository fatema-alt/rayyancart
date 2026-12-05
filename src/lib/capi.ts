import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { getPrivateIntegrationSecrets } from "@/lib/settingsStore";

interface CAPIPurchasePayload {
  eventName: "Purchase" | "InitiateCheckout";
  eventId: string;
  userEmail?: string;
  userPhone?: string;
  sourceUrl: string;
  clientIpAddress?: string;
  userAgent?: string;
  value: number;
  currency: string;
}

export async function sendMetaCAPIEvent(payload: CAPIPurchasePayload) {
  let pixelId = process.env.META_PIXEL_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID || "";
  let token = process.env.META_CAPI_TOKEN || process.env.META_CAPI_ACCESS_TOKEN || "";

  try {
    const [pixelRow, secrets] = await Promise.all([
      prisma.siteSetting.findUnique({ where: { key: "meta_pixel_id" } }),
      getPrivateIntegrationSecrets(),
    ]);
    if (pixelRow?.value) pixelId = pixelRow.value;
    if (secrets["meta_capi_token"]) token = secrets["meta_capi_token"];
  } catch {}

  if (!pixelId || !token) {
    return { success: false, reason: "NOT_CONFIGURED" };
  }

  const hash = (str?: string) => {
    if (!str) return undefined;
    return crypto.createHash("sha256").update(str.trim().toLowerCase()).digest("hex");
  };

  const body = {
    data: [
      {
        event_name: payload.eventName,
        event_time: Math.floor(Date.now() / 1000),
        event_id: payload.eventId,
        event_source_url: payload.sourceUrl,
        action_source: "website",
        user_data: {
          em: payload.userEmail ? [hash(payload.userEmail)] : undefined,
          ph: payload.userPhone ? [hash(payload.userPhone)] : undefined,
          client_ip_address: payload.clientIpAddress,
          client_user_agent: payload.userAgent,
        },
        custom_data: {
          currency: payload.currency || "BDT",
          value: payload.value,
        },
      },
    ],
  };

  try {
    const res = await fetch(`https://graph.facebook.com/v19.0/${pixelId}/events?access_token=${token}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    return { success: true, data };
  } catch (error) {
    console.error("[Meta CAPI Error]", error);
    return { success: false, error };
  }
}
