import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyAdminToken } from "@/lib/auth";
import { logAdminAction } from "@/lib/audit";

// GET all admin users
export async function GET(req: NextRequest) {
  try {
    const authCookie = req.cookies.get("rayyan_admin_auth")?.value;
    const admin = await verifyAdminToken(authCookie);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const users = await prisma.adminUser.findMany({
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json({ success: true, users });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST create new staff/admin (Only SUPER_ADMIN can create)
export async function POST(req: NextRequest) {
  try {
    const authCookie = req.cookies.get("rayyan_admin_auth")?.value;
    const admin = await verifyAdminToken(authCookie);
    if (!admin || admin.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Only Super Administrators can create staff users." }, { status: 403 });
    }

    const body = await req.json();
    const { name, username, password, email, role } = body;

    if (!name || !username || !password) {
      return NextResponse.json(
        { message: "নাম, ইউজারনেম এবং পাসওয়ার্ড প্রদান করুন।" },
        { status: 400 }
      );
    }

    if (String(password).length < 6) {
      return NextResponse.json(
        { message: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।" },
        { status: 400 }
      );
    }

    const cleanUsername = String(username).trim().toLowerCase();
    const existing = await prisma.adminUser.findUnique({
      where: { username: cleanUsername },
    });
    if (existing) {
      return NextResponse.json(
        { message: "এই ইউজারনেমটি আগে থেকেই ব্যবহৃত হচ্ছে!" },
        { status: 400 }
      );
    }

    const hashedPassword = await hashPassword(String(password));

    const newUser = await prisma.adminUser.create({
      data: {
        name: String(name).trim(),
        username: cleanUsername,
        password: hashedPassword,
        email: email ? String(email).trim() : null,
        role: role || "MANAGER",
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    await logAdminAction({
      adminUsername: admin.username,
      action: "CREATE_STAFF_USER",
      entityType: "AdminUser",
      entityId: newUser.id,
      details: { username: newUser.username, role: newUser.role },
    });

    return NextResponse.json({ success: true, user: newUser });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// PATCH update password or role
export async function PATCH(req: NextRequest) {
  try {
    const authCookie = req.cookies.get("rayyan_admin_auth")?.value;
    const admin = await verifyAdminToken(authCookie);
    if (!admin || admin.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Only Super Administrators can modify staff accounts." }, { status: 403 });
    }

    const body = await req.json();
    const { id, password, role, isActive, name } = body;

    if (!id) {
      return NextResponse.json({ message: "User ID required" }, { status: 400 });
    }

    const dataToUpdate: any = {};
    if (password && String(password).trim()) {
      if (String(password).trim().length < 6) {
        return NextResponse.json({ message: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।" }, { status: 400 });
      }
      dataToUpdate.password = await hashPassword(String(password).trim());
    }
    if (role) dataToUpdate.role = role;
    if (typeof isActive === "boolean") dataToUpdate.isActive = isActive;
    if (name) dataToUpdate.name = String(name).trim();

    const updated = await prisma.adminUser.update({
      where: { id },
      data: dataToUpdate,
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    await logAdminAction({
      adminUsername: admin.username,
      action: "UPDATE_STAFF_USER",
      entityType: "AdminUser",
      entityId: updated.id,
      details: { updatedFields: Object.keys(dataToUpdate) },
    });

    return NextResponse.json({ success: true, user: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// DELETE a staff user
export async function DELETE(req: NextRequest) {
  try {
    const authCookie = req.cookies.get("rayyan_admin_auth")?.value;
    const admin = await verifyAdminToken(authCookie);
    if (!admin || admin.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Only Super Administrators can remove staff accounts." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ message: "ID is required" }, { status: 400 });
    }

    const user = await prisma.adminUser.findUnique({ where: { id } });
    if (user?.username === "admin") {
      return NextResponse.json({ message: "Master Admin ডিলিট করা যাবে না!" }, { status: 400 });
    }

    await prisma.adminUser.delete({ where: { id } });

    await logAdminAction({
      adminUsername: admin.username,
      action: "DELETE_STAFF_USER",
      entityType: "AdminUser",
      entityId: id,
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
