import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminToken } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const rl = checkRateLimit(`lead:${ip}`, 30, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json({ success: false, message: "Too many requests" }, { status: 429 });
    }

    const body = await req.json();
    const { customerName, customerPhone, customerEmail, destination, address, cartItems, subtotal } = body;

    if (!customerPhone || String(customerPhone).trim().length < 8) {
      return NextResponse.json({ success: false, message: "Valid phone number required" }, { status: 400 });
    }

    let cleanPhone = String(customerPhone).trim();
    const digits = cleanPhone.replace(/[^0-9]/g, "");
    if (digits.startsWith("880") && digits.length >= 13) {
      cleanPhone = "0" + digits.slice(3);
    } else if (digits.length === 10 && digits.startsWith("1")) {
      cleanPhone = "0" + digits;
    } else if (digits.length === 11 && digits.startsWith("01")) {
      cleanPhone = digits;
    }

    const cleanName = customerName ? String(customerName).trim().slice(0, 100) : null;
    const cleanEmail = customerEmail ? String(customerEmail).trim().toLowerCase().slice(0, 100) : null;
    const cleanAddress = address ? String(address).trim().slice(0, 500) : null;
    const itemsJson = typeof cartItems === "string" ? cartItems : JSON.stringify(cartItems || []);
    const verifiedSubtotal = Math.max(0, Number(subtotal) || 0);

    const last10 = digits.length >= 10 ? digits.slice(-10) : digits;

    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const existing = await prisma.abandonedCart.findFirst({
      where: {
        customerPhone: { contains: last10 },
        createdAt: { gte: yesterday },
        step: { in: ["CHECKOUT_STARTED", "ABANDONED"] },
      },
      orderBy: { updatedAt: "desc" },
    });

    let lead;
    if (existing) {
      lead = await prisma.abandonedCart.update({
        where: { id: existing.id },
        data: {
          customerName: cleanName || existing.customerName,
          customerEmail: cleanEmail || existing.customerEmail,
          destination: destination || existing.destination,
          address: cleanAddress || existing.address,
          cartItems: itemsJson,
          subtotal: verifiedSubtotal > 0 ? verifiedSubtotal : existing.subtotal,
          step: "ABANDONED",
        },
      });
    } else {
      lead = await prisma.abandonedCart.create({
        data: {
          customerName: cleanName,
          customerPhone: cleanPhone,
          customerEmail: cleanEmail,
          destination: destination || "INSIDE_DHAKA",
          address: cleanAddress,
          cartItems: itemsJson,
          subtotal: verifiedSubtotal,
          step: "ABANDONED",
        },
      });
    }

    return NextResponse.json({ success: true, leadId: lead.id });
  } catch (error: any) {
    console.error("Lead capture error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const authCookie = req.cookies.get("rayyan_admin_auth")?.value;
    const admin = await verifyAdminToken(authCookie);
    if (!admin) {
      return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
    }

    const leads = await prisma.abandonedCart.findMany({
      orderBy: { updatedAt: "desc" },
      take: 100,
    });

    const totalAbandoned = leads.filter((l) => l.step === "ABANDONED" || l.step === "CHECKOUT_STARTED").length;
    const lostRevenue = leads
      .filter((l) => l.step === "ABANDONED" || l.step === "CHECKOUT_STARTED")
      .reduce((sum, l) => sum + (Number(l.subtotal) || 0), 0);
    const totalRecovered = leads.filter((l) => l.step === "RECOVERED" || l.step === "CONVERTED").length;

    return NextResponse.json({
      success: true,
      leads,
      metrics: {
        totalAbandoned,
        lostRevenue,
        totalRecovered,
      },
    });
  } catch (error: any) {
    console.error("Fetch leads error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const authCookie = req.cookies.get("rayyan_admin_auth")?.value;
    const admin = await verifyAdminToken(authCookie);
    if (!admin) {
      return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
    }

    const body = await req.json();
    const { id, step, notes } = body;

    if (!id) {
      return NextResponse.json({ success: false, message: "Lead ID required" }, { status: 400 });
    }

    const updated = await prisma.abandonedCart.update({
      where: { id },
      data: {
        step: step || undefined,
        notes: notes !== undefined ? notes : undefined,
      },
    });

    return NextResponse.json({ success: true, lead: updated });
  } catch (error: any) {
    console.error("Update lead error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
