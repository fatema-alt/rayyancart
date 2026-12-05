import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminToken } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const admin = await verifyAdminToken(req.cookies.get("rayyan_admin_auth")?.value);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [pages, navItems] = await Promise.all([
    prisma.cmsPage.findMany({ orderBy: { slug: "asc" } }),
    prisma.navigationItem.findMany({ orderBy: [{ location: "asc" }, { sortOrder: "asc" }] }),
  ]);

  return NextResponse.json({ success: true, pages, navItems });
}

export async function POST(req: NextRequest) {
  const admin = await verifyAdminToken(req.cookies.get("rayyan_admin_auth")?.value);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();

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
      return NextResponse.json({ success: true, navItem: nav });
    }

    const slug = String(body.slug || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-");
    if (!slug || !body.title) {
      return NextResponse.json({ error: "Slug and title required" }, { status: 400 });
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
        content: typeof body.content === "string" ? body.content : JSON.stringify(body.content || []),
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
        content: typeof body.content === "string" ? body.content : JSON.stringify(body.content || []),
        contentBn: body.contentBn || null,
        metaTitle: body.metaTitle || null,
        metaDesc: body.metaDesc || null,
        isPublished: body.isPublished !== false,
      },
    });

    return NextResponse.json({ success: true, page });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const admin = await verifyAdminToken(req.cookies.get("rayyan_admin_auth")?.value);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const kind = searchParams.get("kind");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  if (kind === "navigation") {
    await prisma.navigationItem.delete({ where: { id } });
  } else {
    await prisma.cmsPage.delete({ where: { id } });
  }
  return NextResponse.json({ success: true });
}
