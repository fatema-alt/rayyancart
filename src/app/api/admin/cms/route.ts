import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminGuard";
import { revalidateStorefrontCache } from "@/lib/settingsStore";
import { parsePageDocument } from "@/lib/pageBuilder";

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req, ["SUPER_ADMIN", "MANAGER"]);
  if (auth.errorResponse) return auth.errorResponse;

  const [pages, navItems] = await Promise.all([
    prisma.cmsPage.findMany({ orderBy: { slug: "asc" } }),
    prisma.navigationItem.findMany({ orderBy: [{ location: "asc" }, { sortOrder: "asc" }] }),
  ]);

  return NextResponse.json({ success: true, pages, navItems });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req, ["SUPER_ADMIN", "MANAGER"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();

    if (body.kind === "navigation_reorder" && Array.isArray(body.items)) {
      await prisma.$transaction(
        body.items.map((item: { id: string; sortOrder: number }) =>
          prisma.navigationItem.update({
            where: { id: item.id },
            data: { sortOrder: Number(item.sortOrder) || 0 },
          })
        )
      );
      revalidateStorefrontCache();
      return NextResponse.json({ success: true });
    }

    if (body.kind === "navigation") {
      if (body.id) {
        const nav = await prisma.navigationItem.update({
          where: { id: body.id },
          data: {
            location: body.location,
            label: body.label,
            labelBn: body.labelBn || null,
            href: body.href,
            sortOrder: Number(body.sortOrder) || 0,
            isActive: body.isActive !== false,
            openInNewTab: Boolean(body.openInNewTab),
          },
        });
        revalidateStorefrontCache();
        return NextResponse.json({ success: true, navItem: nav });
      }
      const nav = await prisma.navigationItem.create({
        data: {
          location: body.location || "HEADER",
          label: body.label,
          labelBn: body.labelBn || null,
          href: body.href,
          sortOrder: Number(body.sortOrder) || 0,
          isActive: body.isActive !== false,
          openInNewTab: Boolean(body.openInNewTab),
        },
      });
      revalidateStorefrontCache();
      return NextResponse.json({ success: true, navItem: nav });
    }

    const slug = String(body.slug || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-");
    if (!slug || !body.title) {
      return NextResponse.json({ error: "Slug and title required" }, { status: 400 });
    }

    const serializedContent =
      typeof body.content === "string" ? body.content : JSON.stringify(body.content || []);
    const existingPage = await prisma.cmsPage.findUnique({ where: { slug } });
    if (existingPage && parsePageDocument(existingPage.content) && !parsePageDocument(serializedContent)) {
      return NextResponse.json(
        {
          error:
            "This page is managed by Visual Page Builder. Edit it inside /admin/builder so visual blocks are preserved.",
        },
        { status: 400 }
      );
    }

    const page = await prisma.cmsPage.upsert({
      where: { slug },
      update: {
        title: body.title,
        titleBn: body.titleBn || null,
        subtitle: body.subtitle || null,
        subtitleBn: body.subtitleBn || null,
        badge: body.badge || null,
        badgeBn: body.badgeBn || null,
        content: serializedContent,
        contentBn: body.contentBn || null,
        metaTitle: body.metaTitle || null,
        metaDesc: body.metaDesc || null,
        isPublished: body.isPublished !== false,
      },
      create: {
        slug,
        title: body.title,
        titleBn: body.titleBn || null,
        subtitle: body.subtitle || null,
        subtitleBn: body.subtitleBn || null,
        badge: body.badge || null,
        badgeBn: body.badgeBn || null,
        content: serializedContent,
        contentBn: body.contentBn || null,
        metaTitle: body.metaTitle || null,
        metaDesc: body.metaDesc || null,
        isPublished: body.isPublished !== false,
      },
    });

    revalidateStorefrontCache();
    return NextResponse.json({ success: true, page });
  } catch (err: any) {
    console.error("Admin CMS POST error:", err);
    return NextResponse.json({ error: "Failed to save CMS content" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdmin(req, ["SUPER_ADMIN", "MANAGER"]);
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const kind = searchParams.get("kind");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  if (kind === "navigation") {
    await prisma.navigationItem.delete({ where: { id } });
    revalidateStorefrontCache();
  } else {
    await prisma.cmsPage.delete({ where: { id } });
  }
  return NextResponse.json({ success: true });
}
