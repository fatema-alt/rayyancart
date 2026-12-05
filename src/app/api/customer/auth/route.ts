import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  createCustomerToken,
  verifyCustomerToken,
  hashPassword,
  verifyPassword,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const body = await req.json();
    const { action, name, phone, email, password, address, city } = body;

    // 1. REGISTER
    if (action === "register") {
      const rl = checkRateLimit(`cust_reg:${ip}`, 10, 15 * 60 * 1000);
      if (!rl.allowed) {
        return NextResponse.json({ success: false, message: "Too many attempts. Please wait." }, { status: 429 });
      }

      if (!phone || !name || !email || !password) {
        return NextResponse.json(
          { success: false, message: "নাম, ইমেইল, পাসওয়ার্ড এবং মোবাইল নম্বর প্রদান করা আবশ্যক।" },
          { status: 400 }
        );
      }

      if (String(password).length < 6) {
        return NextResponse.json(
          { success: false, message: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।" },
          { status: 400 }
        );
      }

      const cleanPhone = String(phone).trim();
      const cleanEmail = String(email).trim().toLowerCase();

      if (!cleanEmail.includes("@") || !cleanEmail.includes(".")) {
        return NextResponse.json(
          { success: false, message: "সঠিক ইমেইল অ্যাড্রেস লিখুন।" },
          { status: 400 }
        );
      }

      const existing = await prisma.customer.findUnique({
        where: { phone: cleanPhone },
      });

      if (existing && existing.password) {
        return NextResponse.json(
          { success: false, message: "এই মোবাইল নম্বরে ইতিমধ্যে একটি অ্যাকাউন্ট আছে। অনুগ্রহ করে লগইন করুন।" },
          { status: 400 }
        );
      }

      const hashedPassword = await hashPassword(String(password));

      let customer;
      if (existing) {
        customer = await prisma.customer.update({
          where: { id: existing.id },
          data: {
            name: String(name).trim(),
            email: cleanEmail,
            password: hashedPassword,
            address: address ? String(address).trim() : existing.address,
            city: city || existing.city,
          },
        });
      } else {
        customer = await prisma.customer.create({
          data: {
            name: String(name).trim(),
            phone: cleanPhone,
            email: cleanEmail,
            password: hashedPassword,
            address: address ? String(address).trim() : "",
            city: city || "Dhaka",
          },
        });
      }

      const signedToken = await createCustomerToken(customer.phone);

      const res = NextResponse.json({
        success: true,
        message: "অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে!",
        customer: {
          id: customer.id,
          name: customer.name,
          phone: customer.phone,
          email: customer.email,
          address: customer.address,
          city: customer.city,
          totalSpent: customer.totalSpent,
          totalOrders: customer.totalOrders,
        },
      });

      res.cookies.set("rayyan_customer_session", signedToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });

      return res;
    }

    // 2. LOGIN (Password verified)
    if (action === "login") {
      const rl = checkRateLimit(`cust_login:${ip}`, 15, 15 * 60 * 1000);
      if (!rl.allowed) {
        return NextResponse.json(
          { success: false, message: `অনেকবার ভুল চেষ্টা। ${rl.retryAfterSec} সেকেন্ড পর চেষ্টা করুন।` },
          { status: 429 }
        );
      }

      if (!phone || !password) {
        return NextResponse.json(
          { success: false, message: "মোবাইল নম্বর ও পাসওয়ার্ড প্রদান করুন (অথবা OTP দিয়ে লগইন করুন)।" },
          { status: 400 }
        );
      }

      const cleanPhone = String(phone).trim();
      const digits = cleanPhone.replace(/[^0-9]/g, "");
      const last10 = digits.length >= 10 ? digits.slice(-10) : digits;

      const customer =
        (await prisma.customer.findUnique({ where: { phone: cleanPhone } })) ||
        (last10 ? await prisma.customer.findFirst({ where: { phone: { contains: last10 } } }) : null);

      if (!customer || !customer.password) {
        return NextResponse.json(
          { success: false, message: "অ্যাকাউন্ট পাওয়া যায়নি বা পাসওয়ার্ড সেট করা নেই। OTP লগইন ব্যবহার করুন।" },
          { status: 401 }
        );
      }

      const isPassValid = await verifyPassword(String(password), customer.password);
      if (!isPassValid) {
        return NextResponse.json(
          { success: false, message: "ভুল পাসওয়ার্ড! আবার চেষ্টা করুন।" },
          { status: 401 }
        );
      }

      const signedToken = await createCustomerToken(customer.phone);

      const res = NextResponse.json({
        success: true,
        message: "লগইন সফল হয়েছে!",
        customer: {
          id: customer.id,
          name: customer.name,
          phone: customer.phone,
          email: customer.email,
          address: customer.address,
          city: customer.city,
          totalSpent: customer.totalSpent,
          totalOrders: customer.totalOrders,
        },
      });

      res.cookies.set("rayyan_customer_session", signedToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });

      return res;
    }

    // 3. UPDATE PROFILE (Authenticated only)
    if (action === "update_profile") {
      const rawCookie = req.cookies.get("rayyan_customer_session")?.value;
      const verifiedPhone = await verifyCustomerToken(rawCookie);
      if (!verifiedPhone) {
        return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
      }

      const updated = await prisma.customer.update({
        where: { phone: verifiedPhone },
        data: {
          name: name ? String(name).trim().slice(0, 100) : undefined,
          email: email ? String(email).trim().toLowerCase().slice(0, 120) : undefined,
          address: address !== undefined ? String(address).trim().slice(0, 500) : undefined,
          city: city ? String(city).trim().slice(0, 60) : undefined,
        },
      });

      return NextResponse.json({
        success: true,
        message: "প্রোফাইল আপডেট হয়েছে!",
        customer: {
          id: updated.id,
          name: updated.name,
          phone: updated.phone,
          email: updated.email,
          address: updated.address,
          city: updated.city,
          totalSpent: updated.totalSpent,
          totalOrders: updated.totalOrders,
        },
      });
    }

    // 4. LOGOUT
    if (action === "logout") {
      const res = NextResponse.json({ success: true, message: "লগআউট সফল হয়েছে!" });
      res.cookies.set("rayyan_customer_session", "", {
        path: "/",
        maxAge: 0,
        expires: new Date(0),
      });
      return res;
    }

    return NextResponse.json({ success: false, message: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    console.error("Customer auth error:", error);
    return NextResponse.json(
      { success: false, message: "সার্ভারে ত্রুটি হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const rawSessionCookie = req.cookies.get("rayyan_customer_session")?.value;
    const verifiedPhone = await verifyCustomerToken(rawSessionCookie);

    if (!verifiedPhone) {
      // Optional: safe single-order status check ONLY if BOTH exact orderNumber AND phone match (returns non-PII status only)
      const queryOrderNumber = req.nextUrl.searchParams.get("orderNumber")?.trim().toUpperCase();
      const queryPhone = req.nextUrl.searchParams.get("phone")?.trim();
      if (queryOrderNumber && queryPhone) {
        const last10 = queryPhone.replace(/[^0-9]/g, "").slice(-10);
        const order = await prisma.order.findFirst({
          where: {
            orderNumber: queryOrderNumber,
            customerPhone: { contains: last10 },
          },
          select: {
            id: true,
            orderNumber: true,
            orderStatus: true,
            paymentStatus: true,
            courierName: true,
            courierTrackingCode: true,
            courierStatus: true,
            totalAmount: true,
            advanceAmount: true,
            dueAmount: true,
            createdAt: true,
            items: true,
          },
        });
        if (!order) {
          return NextResponse.json(
            { loggedIn: false, message: "অর্ডার নম্বর বা মোবাইল নম্বর মিলেনি।" },
            { status: 404 }
          );
        }
        return NextResponse.json({ loggedIn: false, trackedOrder: order });
      }

      return NextResponse.json({ loggedIn: false });
    }

    const digits = verifiedPhone.replace(/[^0-9]/g, "");
    const last10 = digits.length >= 10 ? digits.slice(-10) : digits;

    const customer = await prisma.customer.findUnique({
      where: { phone: verifiedPhone },
    });

    const orders = await prisma.order.findMany({
      where: last10
        ? { customerPhone: { contains: last10 } }
        : { customerPhone: verifiedPhone },
      include: { items: true, transactions: true },
      orderBy: { createdAt: "desc" },
    });

    const calculatedSpent = orders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
    const calculatedOrders = orders.length;

    return NextResponse.json({
      loggedIn: true,
      customer: customer || {
        name: orders[0]?.customerName || "Customer",
        phone: verifiedPhone,
        address: orders[0]?.address || "",
        totalSpent: calculatedSpent,
        totalOrders: calculatedOrders,
      },
      orders,
      lifetimeValue: calculatedSpent,
      totalOrders: calculatedOrders,
    });
  } catch (error: any) {
    console.error("Customer session fetch error:", error);
    return NextResponse.json({ loggedIn: false, error: error.message }, { status: 500 });
  }
}
