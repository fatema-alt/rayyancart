import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminGuard";
import { maskSettingsForAdmin, PRIVATE_SECRET_KEYS, revalidateStorefrontCache } from "@/lib/settingsStore";
import { parseCategories } from "@/lib/categoriesStore";
import { logAdminAction } from "@/lib/audit";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdmin(req, ["SUPER_ADMIN", "MANAGER"]);
    if (auth.errorResponse) return auth.errorResponse;

    const settingsRows = await prisma.siteSetting.findMany();
    const settings: Record<string, string> = {};
    settingsRows.forEach((s) => {
      settings[s.key] = s.value;
    });
    return NextResponse.json(maskSettingsForAdmin(settings));
  } catch (error: any) {
    console.error("Admin settings GET error:", error);
    return NextResponse.json({ error: "Failed to load settings" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdmin(req, ["SUPER_ADMIN"]);
    if (auth.errorResponse) return auth.errorResponse;
    const admin = auth.admin;

    const settings = await req.json();
    const updatedKeys: string[] = [];

    for (const [key, value] of Object.entries(settings)) {
      if (typeof value !== "string") continue;
      // Do not overwrite real secrets with masked placeholder strings
      if (PRIVATE_SECRET_KEYS.has(key) && value.includes("••••")) {
        continue;
      }

      await prisma.siteSetting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      });
      updatedKeys.push(key);
    }

    // Keep normalized Category table synced (including removals) when store_categories is saved
    if (typeof settings["store_categories"] === "string") {
      const parsed = parseCategories(settings["store_categories"]);
      const keepSlugs: string[] = [];
      for (let i = 0; i < parsed.length; i++) {
        const c = parsed[i];
        if (!c?.slug || !c?.name) continue;
        keepSlugs.push(c.slug);
        await prisma.category.upsert({
          where: { slug: c.slug },
          update: {
            name: c.name,
            nameBn: c.nameBn || null,
            image: c.image || null,
            sortOrder: i,
            isActive: true,
          },
          create: {
            name: c.name,
            nameBn: c.nameBn || null,
            slug: c.slug,
            image: c.image || null,
            sortOrder: i,
            isActive: true,
          },
        });
      }
      if (keepSlugs.length > 0) {
        await prisma.category.deleteMany({
          where: { slug: { notIn: keepSlugs } },
        });
      } else {
        await prisma.category.deleteMany({});
      }
    }

    await logAdminAction({
      adminUsername: admin.username,
      action: "UPDATE_SETTINGS",
      entityType: "SiteSetting",
      details: { keys: updatedKeys.filter((k) => !PRIVATE_SECRET_KEYS.has(k)) },
    });

    revalidateStorefrontCache();

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Admin settings POST error:", error);
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}
