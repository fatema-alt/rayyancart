import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createAdminToken, hashPassword, verifyPassword } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";
import { logAdminAction } from "@/lib/audit";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const rl = checkRateLimit(`admin_login:${ip}`, 10, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, message: `অনেকবার ভুল চেষ্টা করা হয়েছে। ${rl.retryAfterSec} সেকেন্ড পর আবার চেষ্টা করুন।` },
        { status: 429 }
      );
    }

    const { username, password } = await req.json();

    if (!username || !password) {
      return NextResponse.json({ success: false, message: "ইউজারনেম এবং পাসওয়ার্ড দিন!" }, { status: 400 });
    }

    const cleanUsername = String(username).trim().toLowerCase();
    const rawPassword = String(password);

    let user = await prisma.adminUser.findUnique({
      where: { username: cleanUsername },
    });

    // Bootstrap first admin ONLY if no AdminUser exists yet and env credentials are explicitly provided
    if (!user) {
      const totalAdmins = await prisma.adminUser.count();
      const envUser = process.env.ADMIN_USER?.trim().toLowerCase();
      const envPass = process.env.ADMIN_PASSWORD;
      if (totalAdmins === 0 && envUser && envPass && cleanUsername === envUser && rawPassword === envPass) {
        const hashed = await hashPassword(envPass);
        user = await prisma.adminUser.create({
          data: {
            name: "Master Administrator",
            username: envUser,
            password: hashed,
            role: "SUPER_ADMIN",
            isActive: true,
          },
        });
      }
    }

    if (!user || !user.isActive) {
      return NextResponse.json(
        { success: false, message: "ভুল ইউজারনেম অথবা পাসওয়ার্ড!" },
        { status: 401 }
      );
    }

    const isValid = await verifyPassword(rawPassword, user.password);
    if (!isValid) {
      return NextResponse.json(
        { success: false, message: "ভুল ইউজারনেম অথবা পাসওয়ার্ড!" },
        { status: 401 }
      );
    }

    // Automatically migrate legacy plaintext password to PBKDF2 hash
    if (!user.password.includes(":")) {
      try {
        const upgradedHash = await hashPassword(rawPassword);
        await prisma.adminUser.update({
          where: { id: user.id },
          data: { password: upgradedHash },
        });
      } catch {}
    }

    const signedToken = await createAdminToken({ username: user.username, role: user.role });

    await logAdminAction({
      adminUsername: user.username,
      action: "ADMIN_LOGIN",
      entityType: "AdminUser",
      entityId: user.id,
      ipAddress: ip,
    });

    const response = NextResponse.json({
      success: true,
      message: "লগইন সফল হয়েছে!",
      user: { name: user.name, username: user.username, role: user.role },
    });

    response.cookies.set("rayyan_admin_auth", signedToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (err: any) {
    console.error("Admin login error:", err);
    return NextResponse.json({ success: false, message: "সার্ভার ত্রুটি হয়েছে।" }, { status: 500 });
  }
}
