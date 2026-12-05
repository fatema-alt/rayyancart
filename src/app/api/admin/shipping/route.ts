import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminToken } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const admin = await verifyAdminToken(req.cookies.get("rayyan_admin_auth")?.value);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [zones, currencies] = await Promise.all([
    prisma.shippingZone.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }),
    prisma.currencyRate.findMany({ orderBy: [{ sortOrder: "asc" }] }),
  ]);

  return NextResponse.json({ success: true, zones, currencies });
}

export async function POST(req: NextRequest) {
  const admin = await verifyAdminToken(req.cookies.get("rayyan_admin_auth")?.value);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    if (body.kind === "currency") {
      const rate = await prisma.currencyRate.upsert({
        where: { countryCode: String(body.countryCode).toUpperCase() },
        update: {
          countryName: body.countryName,
          currencyCode: body.currencyCode,
          symbol: body.symbol,
          flag: body.flag || "🌐",
          phonePrefix: body.phonePrefix || "+1",
          rateAgainstBdt: Number(body.rateAgainstBdt) || 1,
          isActive: body.isActive !== false,
        },
        create: {
          countryCode: String(body.countryCode).toUpperCase(),
          countryName: body.countryName,
          currencyCode: body.currencyCode,
          symbol: body.symbol,
          flag: body.flag || "🌐",
          phonePrefix: body.phonePrefix || "+1",
          rateAgainstBdt: Number(body.rateAgainstBdt) || 1,
          isActive: body.isActive !== false,
        },
      });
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

    return NextResponse.json({ success: true, zone });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const admin = await verifyAdminToken(req.cookies.get("rayyan_admin_auth")?.value);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  await prisma.shippingZone.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
