import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminToken } from "@/lib/auth";

export type AdminRole = "SUPER_ADMIN" | "MANAGER" | "SUPPORT" | "DISPATCH";

export interface VerifiedAdmin {
  id: string;
  username: string;
  name: string;
  role: AdminRole;
}

/**
 * Verifies the admin session cookie against the live database record so
 * deactivated or deleted staff accounts lose access immediately, and enforces RBAC.
 */
export async function requireAdmin(
  req: NextRequest,
  allowedRoles?: AdminRole[]
): Promise<{ admin: VerifiedAdmin; errorResponse?: never } | { admin?: never; errorResponse: NextResponse }> {
  const authCookie = req.cookies.get("rayyan_admin_auth")?.value;
  const tokenPayload = await verifyAdminToken(authCookie);
  if (!tokenPayload) {
    return {
      errorResponse: NextResponse.json({ error: "Unauthorized access" }, { status: 401 }),
    };
  }

  const dbAdmin = await prisma.adminUser.findUnique({
    where: { username: tokenPayload.username },
    select: { id: true, username: true, name: true, role: true, isActive: true },
  });

  if (!dbAdmin || !dbAdmin.isActive) {
    return {
      errorResponse: NextResponse.json({ error: "Unauthorized access" }, { status: 401 }),
    };
  }

  const role = (dbAdmin.role || "SUPPORT") as AdminRole;
  if (allowedRoles && !allowedRoles.includes(role)) {
    return {
      errorResponse: NextResponse.json(
        { error: "Forbidden. Insufficient permissions for this action." },
        { status: 403 }
      ),
    };
  }

  return {
    admin: {
      id: dbAdmin.id,
      username: dbAdmin.username,
      name: dbAdmin.name,
      role,
    },
  };
}
