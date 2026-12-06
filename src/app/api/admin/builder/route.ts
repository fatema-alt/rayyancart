import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminGuard";
import { getPublicStorefrontBootstrap, revalidateStorefrontCache } from "@/lib/settingsStore";
import { logAdminAction } from "@/lib/audit";
import {
  buildDefaultHomeDocument,
  buildCmsDefaultDocument,
  parsePageDocument,
  createBlockInstance,
  type PageDocument,
} from "@/lib/pageBuilder";
import { parseThemeConfig } from "@/lib/themeConfig";

const SYSTEM_CMS_SLUGS = [
  "about",
  "shipping",
  "returns",
  "privacy",
  "terms",
  "fraud-prevention",
];

function getPublicUrlForSlug(slug: string): string {
  if (slug === "home") return "/";
  if (slug === "about") return "/about";
  if (["shipping", "returns", "privacy", "terms", "fraud-prevention"].includes(slug)) {
    return `/policy/${slug}`;
  }
  return `/pages/${slug}`;
}

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req, ["SUPER_ADMIN", "MANAGER"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const [bootstrap, cmsRows, products, mediaAssets, navItems, homeDraftRow] = await Promise.all([
      getPublicStorefrontBootstrap(),
      prisma.cmsPage.findMany({ orderBy: { slug: "asc" } }),
      prisma.product.findMany({
        where: { status: "ACTIVE" },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        take: 60,
      }),
      prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" }, take: 120 }),
      prisma.navigationItem.findMany({ orderBy: [{ location: "asc" }, { sortOrder: "asc" }] }),
      prisma.siteSetting.findUnique({ where: { key: "page_builder_home_draft" } }),
    ]);

    const pages: Array<PageDocument & { publicUrl: string; isSystem: boolean }> = [];

    // 1. Homepage Document
    const publishedHome = bootstrap.homePageDocument || buildDefaultHomeDocument(bootstrap.themeConfig);
    const draftHome = parsePageDocument(homeDraftRow?.value);
    pages.push({
      ...publishedHome,
      slug: "home",
      title: publishedHome.title || "Homepage",
      draftBlocks: draftHome?.blocks,
      publicUrl: "/",
      isSystem: true,
    });

    // 2. System & Custom CMS Pages
    const cmsBySlug = new Map(cmsRows.map((c) => [c.slug, c]));
    const allSlugs = Array.from(new Set([...SYSTEM_CMS_SLUGS, ...cmsRows.map((c) => c.slug)]));

    for (const slug of allSlugs) {
      const dbRow = cmsBySlug.get(slug);
      const parsed = parsePageDocument(dbRow?.content);
      if (parsed) {
        pages.push({
          ...parsed,
          slug,
          title: dbRow?.title || parsed.title || slug,
          metaTitle: dbRow?.metaTitle || parsed.metaTitle || "",
          metaDesc: dbRow?.metaDesc || parsed.metaDesc || "",
          status: dbRow?.isPublished === false ? "DRAFT" : "PUBLISHED",
          publicUrl: getPublicUrlForSlug(slug),
          isSystem: SYSTEM_CMS_SLUGS.includes(slug),
        });
      } else {
        const defDoc = buildCmsDefaultDocument(slug, bootstrap);
        if (defDoc) {
          pages.push({
            ...defDoc,
            title: dbRow?.title || defDoc.title,
            metaTitle: dbRow?.metaTitle || defDoc.metaTitle || "",
            metaDesc: dbRow?.metaDesc || defDoc.metaDesc || "",
            status: dbRow?.isPublished === false ? "DRAFT" : "PUBLISHED",
            publicUrl: getPublicUrlForSlug(slug),
            isSystem: SYSTEM_CMS_SLUGS.includes(slug),
          });
        } else if (dbRow) {
          // Legacy plain-text or custom CMS row
          pages.push({
            __builderVersion: 2,
            slug,
            title: dbRow.title,
            metaTitle: dbRow.metaTitle || "",
            metaDesc: dbRow.metaDesc || "",
            status: dbRow.isPublished ? "PUBLISHED" : "DRAFT",
            blocks: [
              createBlockInstance("rich-text", {
                badge: dbRow.badge || bootstrap.brand.name,
                heading: dbRow.title,
                body: dbRow.content || dbRow.subtitle || "",
              }),
            ],
            publicUrl: getPublicUrlForSlug(slug),
            isSystem: false,
          });
        }
      }
    }

    return NextResponse.json({
      success: true,
      pages,
      bootstrap,
      products,
      mediaAssets,
      navItems,
    });
  } catch (err: any) {
    console.error("Builder GET error:", err);
    return NextResponse.json({ error: "Failed to load page builder state" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req, ["SUPER_ADMIN", "MANAGER"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const action = String(body.action || "");

    if (action === "save_page") {
      const slug = String(body.slug || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-");
      const mode: "draft" | "publish" = body.mode === "draft" ? "draft" : "publish";
      const doc = body.document as PageDocument;

      if (!slug || !doc || !Array.isArray(doc.blocks)) {
        return NextResponse.json({ error: "Invalid page document" }, { status: 400 });
      }

      const nowIso = new Date().toISOString();

      if (slug === "home") {
        if (mode === "draft") {
          const draftDoc: PageDocument = {
            ...doc,
            __builderVersion: 2,
            slug: "home",
            status: "DRAFT",
            updatedAt: nowIso,
          };
          await prisma.siteSetting.upsert({
            where: { key: "page_builder_home_draft" },
            update: { value: JSON.stringify(draftDoc) },
            create: { key: "page_builder_home_draft", value: JSON.stringify(draftDoc) },
          });
          return NextResponse.json({ success: true, mode: "draft", updatedAt: nowIso });
        }

        const publishedDoc: PageDocument = {
          ...doc,
          __builderVersion: 2,
          slug: "home",
          status: "PUBLISHED",
          draftBlocks: undefined,
          updatedAt: nowIso,
        };

        await prisma.siteSetting.upsert({
          where: { key: "page_builder_home" },
          update: { value: JSON.stringify(publishedDoc) },
          create: { key: "page_builder_home", value: JSON.stringify(publishedDoc) },
        });
        await prisma.siteSetting.deleteMany({ where: { key: "page_builder_home_draft" } });

        await logAdminAction({
          adminUsername: auth.admin.username,
          action: "PUBLISH_PAGE",
          entityType: "PageBuilder",
          entityId: "home",
          details: { blockCount: publishedDoc.blocks.length },
        });

        revalidateStorefrontCache();
        return NextResponse.json({ success: true, mode: "publish", updatedAt: nowIso });
      }

      // CMS / Custom Page
      const existing = await prisma.cmsPage.findUnique({ where: { slug } });
      const existingParsed = parsePageDocument(existing?.content);

      const savedDoc: PageDocument =
        mode === "draft"
          ? {
              __builderVersion: 2,
              slug,
              title: doc.title || existing?.title || slug,
              metaTitle: doc.metaTitle || existing?.metaTitle || "",
              metaDesc: doc.metaDesc || existing?.metaDesc || "",
              status: existing?.isPublished ? "PUBLISHED" : "DRAFT",
              blocks: existingParsed?.blocks || doc.blocks,
              draftBlocks: doc.blocks,
              updatedAt: nowIso,
            }
          : {
              __builderVersion: 2,
              slug,
              title: doc.title || existing?.title || slug,
              metaTitle: doc.metaTitle || existing?.metaTitle || "",
              metaDesc: doc.metaDesc || existing?.metaDesc || "",
              status: "PUBLISHED",
              blocks: doc.blocks,
              draftBlocks: undefined,
              updatedAt: nowIso,
            };

      await prisma.cmsPage.upsert({
        where: { slug },
        update: {
          title: savedDoc.title,
          metaTitle: savedDoc.metaTitle || null,
          metaDesc: savedDoc.metaDesc || null,
          content: JSON.stringify(savedDoc),
          isPublished: mode === "publish" ? true : existing ? existing.isPublished : false,
        },
        create: {
          slug,
          title: savedDoc.title,
          metaTitle: savedDoc.metaTitle || null,
          metaDesc: savedDoc.metaDesc || null,
          content: JSON.stringify(savedDoc),
          isPublished: mode === "publish",
        },
      });

      if (mode === "publish") {
        await logAdminAction({
          adminUsername: auth.admin.username,
          action: "PUBLISH_PAGE",
          entityType: "CmsPage",
          entityId: slug,
          details: { blockCount: savedDoc.blocks.length },
        });
        revalidateStorefrontCache();
      }

      return NextResponse.json({ success: true, mode, updatedAt: nowIso });
    }

    if (action === "create_page") {
      const rawSlug = String(body.slug || body.title || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-+|-+$/g, "");
      const title = String(body.title || "").trim() || rawSlug;

      if (!rawSlug || rawSlug === "home") {
        return NextResponse.json({ error: "Please provide a valid unique page slug" }, { status: 400 });
      }

      const existing = await prisma.cmsPage.findUnique({ where: { slug: rawSlug } });
      if (existing) {
        return NextResponse.json({ error: `A page with slug "${rawSlug}" already exists` }, { status: 409 });
      }

      const starterBlocks =
        Array.isArray(body.blocks) && body.blocks.length > 0
          ? body.blocks
          : [
              createBlockInstance("rich-text", {
                badge: "New Page",
                heading: title,
                body: "Edit this block or drag new sections from the left panel to design your page.",
              }),
              createBlockInstance("cta-banner"),
            ];

      const starterDoc: PageDocument = {
        __builderVersion: 2,
        slug: rawSlug,
        title,
        metaTitle: title,
        metaDesc: "",
        status: "DRAFT",
        blocks: starterBlocks,
        updatedAt: new Date().toISOString(),
      };

      await prisma.cmsPage.create({
        data: {
          slug: rawSlug,
          title,
          content: JSON.stringify(starterDoc),
          isPublished: false,
        },
      });

      return NextResponse.json({
        success: true,
        page: {
          ...starterDoc,
          publicUrl: getPublicUrlForSlug(rawSlug),
          isSystem: false,
        },
      });
    }

    if (action === "delete_page") {
      const slug = String(body.slug || "").trim().toLowerCase();
      if (!slug || slug === "home" || SYSTEM_CMS_SLUGS.includes(slug)) {
        return NextResponse.json({ error: "Core system pages cannot be deleted" }, { status: 400 });
      }
      await prisma.cmsPage.deleteMany({ where: { slug } });
      await logAdminAction({
        adminUsername: auth.admin.username,
        action: "DELETE_PAGE",
        entityType: "CmsPage",
        entityId: slug,
      });
      revalidateStorefrontCache();
      return NextResponse.json({ success: true });
    }

    if (action === "save_global") {
      const { brand, contact, themeConfig, navItems } = body;

      const settingUpdates: Record<string, string> = {};
      if (brand) {
        if (typeof brand.name === "string") settingUpdates["store_name"] = brand.name;
        if (typeof brand.nameHighlight === "string") settingUpdates["store_name_highlight"] = brand.nameHighlight;
        if (typeof brand.tagline === "string") settingUpdates["store_tagline"] = brand.tagline;
        if (typeof brand.description === "string") settingUpdates["store_description"] = brand.description;
      }
      if (contact) {
        if (typeof contact.hotline === "string") settingUpdates["contact_hotline"] = contact.hotline;
        if (typeof contact.whatsapp === "string") settingUpdates["contact_whatsapp"] = contact.whatsapp;
        if (typeof contact.email === "string") settingUpdates["contact_email"] = contact.email;
        if (typeof contact.address === "string") settingUpdates["contact_address"] = contact.address;
        if (typeof contact.hours === "string") settingUpdates["contact_hours"] = contact.hours;
      }
      if (themeConfig) {
        const currentRow = await prisma.siteSetting.findUnique({ where: { key: "storefront_theme_config" } });
        const currentTheme = parseThemeConfig(currentRow?.value);
        const merged = {
          ...currentTheme,
          global: { ...currentTheme.global, ...themeConfig.global },
          announcement: { ...currentTheme.announcement, ...themeConfig.announcement },
          footer: { ...currentTheme.footer, ...themeConfig.footer },
        };
        settingUpdates["storefront_theme_config"] = JSON.stringify(merged);
      }

      for (const [key, value] of Object.entries(settingUpdates)) {
        await prisma.siteSetting.upsert({
          where: { key },
          update: { value },
          create: { key, value },
        });
      }

      if (Array.isArray(navItems)) {
        await prisma.navigationItem.deleteMany({});
        for (let i = 0; i < navItems.length; i++) {
          const item = navItems[i];
          if (!item?.label || !item?.href) continue;
          await prisma.navigationItem.create({
            data: {
              location: item.location || "HEADER",
              label: String(item.label).trim(),
              labelBn: item.labelBn ? String(item.labelBn).trim() : null,
              href: String(item.href).trim(),
              sortOrder: i,
              isActive: item.isActive !== false,
              openInNewTab: Boolean(item.openInNewTab),
            },
          });
        }
      }

      await logAdminAction({
        adminUsername: auth.admin.username,
        action: "UPDATE_GLOBAL_BUILDER",
        entityType: "SiteSetting",
        details: { updatedKeys: Object.keys(settingUpdates) },
      });

      revalidateStorefrontCache();
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Unknown builder action" }, { status: 400 });
  } catch (err: any) {
    console.error("Builder POST error:", err);
    return NextResponse.json({ error: "Failed to save builder changes" }, { status: 500 });
  }
}
