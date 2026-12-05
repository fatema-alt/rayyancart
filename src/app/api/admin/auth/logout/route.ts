import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const response = NextResponse.json({ success: true, message: "লগআউট সফল হয়েছে!" });
  
  // Explicitly wipe the cookie across the entire domain path
  response.cookies.set("rayyan_admin_auth", "", {
    path: "/",
    maxAge: 0,
    expires: new Date(0),
  });
  
  return response;
}
