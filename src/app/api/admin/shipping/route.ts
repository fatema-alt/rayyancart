import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminGuard";
import { revalidateStorefrontCache } from "@/lib/settingsStore";

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req, ["SUPER_ADMIN", "MANAGER"]);
  if (auth.errorResponse) return auth.errorResponse;

  const [zones, currencies] = await Promise.all([
    prisma.shippingZone.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }),
    prisma.currencyRate.findMany({ orderBy: [{ sortOrder: "asc" }] }),
  ]);

  return NextResponse.json({ success: true, zones, currencies });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req, ["SUPER_ADMIN", "MANAGER"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    if (body.kind === "currency") {
      const countryCode = String(body.countryCode || "").trim().toUpperCase();
      const currencyCode = String(body.currencyCode || "").trim().toUpperCase();
      const rateVal = Number(body.rateAgainstBdt);
      if (!countryCode || !body.countryName || !currencyCode || !body.symbol || !Number.isFinite(rateVal) || rateVal <= 0) {
        return NextResponse.json(
          { error: "Valid country code, country name, currency code, symbol, and positive rate are required" },
          { status: 400 }
        );
      }

      const rate = await prisma.currencyRate.upsert({
        where: { countryCode },
        update: {
          countryName: String(body.countryName).trim(),
          currencyCode,
          symbol: String(body.symbol).trim(),
          flag: body.flag || "🌐",
          phonePrefix: body.phonePrefix || "+1",
          rateAgainstBdt: rateVal,
          isActive: body.isActive !== false,
          ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) || 0 } : {}),
        },
        create: {
          countryCode,
          countryName: String(body.countryName).trim(),
          currencyCode,
          symbol: String(body.symbol).trim(),
          flag: body.flag || "🌐",
          phonePrefix: body.phonePrefix || "+1",
          rateAgainstBdt: rateVal,
          isActive: body.isActive !== false,
          sortOrder: Number(body.sortOrder) || 0,
        },
      });
      revalidateStorefrontCache();
      return NextResponse.json({ success: true, currency: rate });
    }

    const code = String(body.code || "").trim().toUpperCase();
    if (!code || !body.name) {
      return NextResponse.json({ error: "Zone code and name required" }, { status: 400 });
    }

    const zone = await prisma.shippingZone.upsert({
      where: { code },
      update: {
        name: body.name,
        nameBn: body.nameBn || null,
        countryCode: body.countryCode || "BGD",
        deliveryFeeBdt: Number(body.deliveryFeeBdt) || 0,
        freeShippingMinBdt: body.freeShippingMinBdt ? Number(body.freeShippingMinBdt) : null,
        advanceFeeType: body.advanceFeeType || "DELIVERY_FEE",
        advanceFeeValue: Number(body.advanceFeeValue ?? body.deliveryFeeBdt) || 0,
        estimatedDays: body.estimatedDays || "24-48 Hours",
        courierName: body.courierName || "Steadfast & Pathao",
        isActive: body.isActive !== false,
      },
      create: {
        code,
        name: body.name,
        nameBn: body.nameBn || null,
        countryCode: body.countryCode || "BGD",
        deliveryFeeBdt: Number(body.deliveryFeeBdt) || 0,
        freeShippingMinBdt: body.freeShippingMinBdt ? Number(body.freeShippingMinBdt) : null,
        advanceFeeType: body.advanceFeeType || "DELIVERY_FEE",
        advanceFeeValue: Number(body.advanceFeeValue ?? body.deliveryFeeBdt) || 0,
        estimatedDays: body.estimatedDays || "24-48 Hours",
        courierName: body.courierName || "Steadfast & Pathao",
        isActive: body.isActive !== false,
      },
    });

    revalidateStorefrontCache();
    return NextResponse.json({ success: true, zone });
  } catch (err: any) {
    console.error("Admin shipping POST error:", err);
    return NextResponse.json({ error: "Failed to save shipping config" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdmin(req, ["SUPER_ADMIN", "MANAGER"]);
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const kind = searchParams.get("kind");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  if (kind === "currency") {
    await prisma.currencyRate.delete({ where: { id } });
  } else {
    await prisma.shippingZone.delete({ where: { id } });
  }
  revalidateStorefrontCache();
  return NextResponse.json({ success: true });
}
