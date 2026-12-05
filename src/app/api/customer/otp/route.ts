import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createCustomerToken, hashOtpCode } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";
import { getPrivateIntegrationSecrets } from "@/lib/settingsStore";

function normalizePhone(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, "");
  if (digits.startsWith("880") && digits.length >= 13) return "0" + digits.slice(3);
  if (digits.length === 10 && digits.startsWith("1")) return "0" + digits;
  return raw.trim();
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const body = await req.json();
    const { action, phone, code, purpose = "LOGIN" } = body;

    if (!phone || String(phone).trim().length < 8) {
      return NextResponse.json(
        { success: false, message: "সঠিক মোবাইল নম্বর প্রদান করুন।" },
        { status: 400 }
      );
    }

    const cleanPhone = normalizePhone(String(phone));
    const digits = cleanPhone.replace(/[^0-9]/g, "");
    const last10 = digits.length >= 10 ? digits.slice(-10) : digits;

    // 1. SEND OTP
    if (action === "send") {
      const rl = checkRateLimit(`otp_send:${ip}:${last10}`, 5, 10 * 60 * 1000);
      if (!rl.allowed) {
        return NextResponse.json(
          { success: false, message: `অনুগ্রহ করে ${rl.retryAfterSec} সেকেন্ড পর আবার চেষ্টা করুন।` },
          { status: 429 }
        );
      }

      const otpCode = String(Math.floor(100000 + Math.random() * 900000));
      const codeHash = await hashOtpCode(last10, otpCode);
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 mins

      await prisma.customerOtp.create({
        data: {
          phone: last10,
          codeHash,
          purpose,
          expiresAt,
        },
      });

      // Attempt SMS dispatch if gateway is configured in private settings / env
      let smsSent = false;
      try {
        const secrets = await getPrivateIntegrationSecrets();
        const smsKey = secrets["sms_api_key"] || process.env.SMS_API_KEY;
        const senderId = secrets["sms_sender_id"] || process.env.SMS_SENDER_ID || "RayyanCart";
        const smsEndpoint = process.env.SMS_GATEWAY_URL;
        if (smsKey && smsEndpoint) {
          await fetch(smsEndpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${smsKey}` },
            body: JSON.stringify({
              sender_id: senderId,
              number: cleanPhone,
              message: `Your RayyanCart verification code is ${otpCode}. Valid for 5 minutes.`,
            }),
          });
          smsSent = true;
        }
      } catch (smsErr) {
        console.error("[OTP SMS Error]", smsErr);
      }

      const allowDevPreview = !smsSent && (process.env.NODE_ENV !== "production" || process.env.OTP_DEV_MODE === "true");

      return NextResponse.json({
        success: true,
        message: smsSent
          ? "আপনার মোবাইলে ৬ ডিজিটের ভেরিফিকেশন কোড পাঠানো হয়েছে।"
          : "ভেরিফিকেশন কোড তৈরি হয়েছে।",
        ...(allowDevPreview ? { devOtp: otpCode } : {}),
      });
    }

    // 2. VERIFY OTP
    if (action === "verify") {
      const rl = checkRateLimit(`otp_verify:${ip}:${last10}`, 10, 10 * 60 * 1000);
      if (!rl.allowed) {
        return NextResponse.json(
          { success: false, message: "অনেকবার ভুল কোড দেওয়া হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।" },
          { status: 429 }
        );
      }

      if (!code || String(code).trim().length !== 6) {
        return NextResponse.json(
          { success: false, message: "৬ ডিজিটের সঠিক কোড লিখুন।" },
          { status: 400 }
        );
      }

      const otpRecord = await prisma.customerOtp.findFirst({
        where: {
          phone: last10,
          purpose,
          verifiedAt: null,
          expiresAt: { gt: new Date() },
        },
        orderBy: { createdAt: "desc" },
      });

      if (!otpRecord || otpRecord.attempts >= 5) {
        return NextResponse.json(
          { success: false, message: "কোডটির মেয়াদ শেষ অথবা অকার্যকর। নতুন কোড নিন।" },
          { status: 400 }
        );
      }

      const expectedHash = await hashOtpCode(last10, String(code).trim());
      if (expectedHash !== otpRecord.codeHash) {
        await prisma.customerOtp.update({
          where: { id: otpRecord.id },
          data: { attempts: { increment: 1 } },
        });
        return NextResponse.json(
          { success: false, message: "ভুল OTP কোড! আবার চেষ্টা করুন।" },
          { status: 401 }
        );
      }

      await prisma.customerOtp.update({
        where: { id: otpRecord.id },
        data: { verifiedAt: new Date() },
      });

      // Find or create customer safely after verification
      let customer = await prisma.customer.findFirst({
        where: { phone: { contains: last10 } },
      });

      if (!customer) {
        const pastOrder = await prisma.order.findFirst({
          where: { customerPhone: { contains: last10 } },
          orderBy: { createdAt: "desc" },
        });
        customer = await prisma.customer.create({
          data: {
            name: pastOrder?.customerName || "Valued Customer",
            phone: pastOrder?.customerPhone || cleanPhone,
            address: pastOrder?.address || null,
            city: pastOrder?.destination === "INSIDE_DHAKA" ? "Dhaka" : "Outside Dhaka",
          },
        });
      }

      const signedToken = await createCustomerToken(customer.phone);
      const res = NextResponse.json({
        success: true,
        message: "ভেরিফিকেশন সফল হয়েছে!",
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

    return NextResponse.json({ success: false, message: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    console.error("Customer OTP error:", error);
    return NextResponse.json({ success: false, message: "সার্ভারে ত্রুটি হয়েছে।" }, { status: 500 });
  }
}
