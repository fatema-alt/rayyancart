import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ ok: true, db: "connected", timestamp: new Date().toISOString() });
  } catch (error: any) {
    return NextResponse.json(
      { ok: false, db: "disconnected", error: error.message },
      { status: 503 }
    );
  }
}
