import { NextRequest, NextResponse } from "next/server";
import { verifyAdminToken } from "@/lib/auth";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Exclude login routes
  if (pathname === "/admin/login" || pathname === "/api/admin/auth/login") {
    return NextResponse.next();
  }

  // Check admin API routes
  if (pathname.startsWith("/api/admin")) {
    const authCookie = req.cookies.get("rayyan_admin_auth")?.value;
    const admin = await verifyAdminToken(authCookie);
    if (!admin) {
      return NextResponse.json(
        { error: "Unauthorized. Administrator session required." },
        { status: 401 }
      );
    }
    return NextResponse.next();
  }

  // Check admin UI routes
  if (pathname.startsWith("/admin")) {
    const authCookie = req.cookies.get("rayyan_admin_auth")?.value;
    const admin = await verifyAdminToken(authCookie);
    if (!admin) {
      const loginUrl = new URL("/admin/login", req.url);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
