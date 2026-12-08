import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminGuard";
import { logAdminAction } from "@/lib/audit";

// GET all products for admin
export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdmin(req, ["SUPER_ADMIN", "MANAGER", "SUPPORT", "DISPATCH"]);
    if (auth.errorResponse) return auth.errorResponse;

    const products = await prisma.product.findMany({
      include: { variants: { orderBy: { createdAt: "asc" } } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, products });
  } catch (error: any) {
    console.error("Admin products GET error:", error);
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 });
  }
}

interface VariantInput {
  id?: string;
  sku?: string | null;
  size?: string | null;
  color?: string | null;
  priceOverride?: number | string | null;
  compareAtPriceOverride?: number | string | null;
  stock?: number | string;
  image?: string | null;
  isActive?: boolean;
}

function sanitizeVariants(rawVariants: unknown): { error?: string; variants: Array<{
  id?: string;
  sku: string | null;
  size: string | null;
  color: string | null;
  priceOverride: number | null;
  compareAtPriceOverride: number | null;
  stock: number;
  image: string | null;
  isActive: boolean;
}> } {
  if (!Array.isArray(rawVariants)) return { variants: [] };

  const sanitized = [];
  for (const item of rawVariants as VariantInput[]) {
    const stockNum = item.stock !== undefined && item.stock !== "" ? Number(item.stock) : 0;
    if (!Number.isFinite(stockNum) || stockNum < 0) {
      return { error: "Variant stock must be a non-negative integer", variants: [] };
    }

    let priceOverride: number | null = null;
    if (item.priceOverride !== undefined && item.priceOverride !== null && item.priceOverride !== "") {
      const p = Number(item.priceOverride);
      if (!Number.isFinite(p) || p < 0) {
        return { error: "Variant price override must be a non-negative number", variants: [] };
      }
      priceOverride = p;
    }

    let compareAtPriceOverride: number | null = null;
    if (
      item.compareAtPriceOverride !== undefined &&
      item.compareAtPriceOverride !== null &&
      item.compareAtPriceOverride !== ""
    ) {
      const cp = Number(item.compareAtPriceOverride);
      if (!Number.isFinite(cp) || cp < 0) {
        return { error: "Variant compare-at price override must be a non-negative number", variants: [] };
      }
      compareAtPriceOverride = cp;
    }

    sanitized.push({
      id: item.id && !String(item.id).startsWith("tmp-") ? String(item.id) : undefined,
      sku: item.sku ? String(item.sku).trim() : null,
      size: item.size ? String(item.size).trim() : null,
      color: item.color ? String(item.color).trim() : null,
      priceOverride,
      compareAtPriceOverride,
      stock: Math.floor(stockNum),
      image: item.image ? String(item.image).trim() : null,
      isActive: item.isActive !== undefined ? Boolean(item.isActive) : true,
    });
  }

  return { variants: sanitized };
}

// CREATE new product with full fields
export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdmin(req, ["SUPER_ADMIN", "MANAGER"]);
    if (auth.errorResponse) return auth.errorResponse;

    const body = await req.json();
    const {
      name,
      slug,
      price,
      compareAtPrice,
      category,
      subCategory,
      stock,
      images,
      description,
      sizes,
      colors,
      isFeatured,
      metaTitle,
      metaDesc,
      videoUrl,
      status,
      sku,
      tags,
      sizeGuide,
      weightGrams,
      nameBn,
      descriptionBn,
      variants,
    } = body;

    const numPrice = Number(price);
    const numStock = stock !== undefined ? Number(stock) : 50;
    if (!name || !Number.isFinite(numPrice) || numPrice < 0) {
      return NextResponse.json({ error: "Valid product name and non-negative price are required" }, { status: 400 });
    }
    if (!Number.isFinite(numStock) || numStock < 0) {
      return NextResponse.json({ error: "Stock must be a non-negative integer" }, { status: 400 });
    }

    const parsedVariants = sanitizeVariants(variants);
    if (parsedVariants.error) {
      return NextResponse.json({ error: parsedVariants.error }, { status: 400 });
    }

    const baseSlug = (slug || name)
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");

    // Check slug collision
    let finalSlug = baseSlug || `prod-${Date.now()}`;
    const existing = await prisma.product.findUnique({ where: { slug: finalSlug } });
    if (existing) {
      finalSlug = `${finalSlug}-${Date.now().toString().slice(-4)}`;
    }

    const parsedWeight =
      weightGrams !== undefined && weightGrams !== null && weightGrams !== ""
        ? Math.max(0, Math.floor(Number(weightGrams)))
        : 300;

    const allowedStatuses = new Set(["ACTIVE", "DRAFT", "ARCHIVED"]);
    const product = await prisma.product.create({
      data: {
        name,
        nameBn: nameBn || null,
        slug: finalSlug,
        sku: sku || null,
        price: numPrice,
        compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
        category: category || "baby",
        subCategory: subCategory || null,
        stock: Math.floor(numStock),
        images: typeof images === "string" ? images : JSON.stringify(images || []),
        description: description || "",
        descriptionBn: descriptionBn || null,
        sizes: sizes || "",
        colors: colors || "",
        tags: tags || null,
        sizeGuide: sizeGuide || null,
        weightGrams: Number.isFinite(parsedWeight) ? parsedWeight : 300,
        status: status && allowedStatuses.has(status) ? status : "ACTIVE",
        isFeatured: isFeatured !== undefined ? Boolean(isFeatured) : true,
        metaTitle: metaTitle || null,
        metaDesc: metaDesc || null,
        videoUrl: videoUrl || null,
        variants:
          parsedVariants.variants.length > 0
            ? {
                create: parsedVariants.variants.map(({ id: _omit, ...v }) => v),
              }
            : undefined,
      },
      include: { variants: { orderBy: { createdAt: "asc" } } },
    });

    await logAdminAction({
      adminUsername: auth.admin.username,
      action: "CREATE_PRODUCT",
      entityType: "Product",
      entityId: product.id,
      details: { slug: product.slug, price: product.price },
    });

    return NextResponse.json({ success: true, product });
  } catch (error: any) {
    console.error("Admin product create error:", error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}

// UPDATE existing product
export async function PUT(req: NextRequest) {
  try {
    const auth = await requireAdmin(req, ["SUPER_ADMIN", "MANAGER"]);
    if (auth.errorResponse) return auth.errorResponse;

    const body = await req.json();
    const {
      id,
      name,
      slug,
      price,
      compareAtPrice,
      category,
      subCategory,
      stock,
      images,
      description,
      sizes,
      colors,
      isFeatured,
      metaTitle,
      metaDesc,
      videoUrl,
      status,
      sku,
      tags,
      sizeGuide,
      weightGrams,
      nameBn,
      descriptionBn,
      variants,
    } = body;

    if (!id) {
      return NextResponse.json({ error: "Product ID is required for update" }, { status: 400 });
    }

    const hasVariants = Array.isArray(variants);
    const parsedVariants = hasVariants ? sanitizeVariants(variants) : { variants: [] };
    if (parsedVariants.error) {
      return NextResponse.json({ error: parsedVariants.error }, { status: 400 });
    }

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (slug !== undefined) updateData.slug = slug;
    if (price !== undefined) {
      const p = Number(price);
      if (!Number.isFinite(p) || p < 0) return NextResponse.json({ error: "Invalid price" }, { status: 400 });
      updateData.price = p;
    }
    if (compareAtPrice !== undefined) updateData.compareAtPrice = compareAtPrice ? Number(compareAtPrice) : null;
    if (category !== undefined) updateData.category = category;
    if (subCategory !== undefined) updateData.subCategory = subCategory || null;
    if (stock !== undefined) {
      const s = Number(stock);
      if (!Number.isFinite(s) || s < 0) return NextResponse.json({ error: "Invalid stock" }, { status: 400 });
      updateData.stock = Math.floor(s);
    }
    if (images !== undefined) updateData.images = typeof images === "string" ? images : JSON.stringify(images);
    if (description !== undefined) updateData.description = description;
    if (sizes !== undefined) updateData.sizes = sizes;
    if (colors !== undefined) updateData.colors = colors;
    if (isFeatured !== undefined) updateData.isFeatured = Boolean(isFeatured);
    if (metaTitle !== undefined) updateData.metaTitle = metaTitle || null;
    if (metaDesc !== undefined) updateData.metaDesc = metaDesc || null;
    if (videoUrl !== undefined) updateData.videoUrl = videoUrl || null;
    if (sku !== undefined) updateData.sku = sku || null;
    if (tags !== undefined) updateData.tags = tags || null;
    if (sizeGuide !== undefined) updateData.sizeGuide = sizeGuide || null;
    if (nameBn !== undefined) updateData.nameBn = nameBn || null;
    if (descriptionBn !== undefined) updateData.descriptionBn = descriptionBn || null;
    if (weightGrams !== undefined) {
      if (weightGrams === null || weightGrams === "") {
        updateData.weightGrams = null;
      } else {
        const w = Number(weightGrams);
        if (!Number.isFinite(w) || w < 0) return NextResponse.json({ error: "Invalid weight" }, { status: 400 });
        updateData.weightGrams = Math.floor(w);
      }
    }
    if (status !== undefined && ["ACTIVE", "DRAFT", "ARCHIVED"].includes(status)) {
      updateData.status = status;
    }

    const product = await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: updateData,
      });

      if (hasVariants) {
        const keepIds = parsedVariants.variants.map((v) => v.id).filter(Boolean) as string[];
        await tx.productVariant.deleteMany({
          where: {
            productId: id,
            ...(keepIds.length > 0 ? { id: { notIn: keepIds } } : {}),
          },
        });

        for (const v of parsedVariants.variants) {
          const { id: variantId, ...variantData } = v;
          if (variantId) {
            const updated = await tx.productVariant.updateMany({
              where: { id: variantId, productId: id },
              data: variantData,
            });
            if (updated.count === 0) {
              await tx.productVariant.create({
                data: { productId: id, ...variantData },
              });
            }
          } else {
            await tx.productVariant.create({
              data: { productId: id, ...variantData },
            });
          }
        }
      }

      return tx.product.findUniqueOrThrow({
        where: { id },
        include: { variants: { orderBy: { createdAt: "asc" } } },
      });
    });

    await logAdminAction({
      adminUsername: auth.admin.username,
      action: "UPDATE_PRODUCT",
      entityType: "Product",
      entityId: product.id,
      details: { updatedFields: Object.keys(updateData), variantCount: product.variants.length },
    });

    return NextResponse.json({ success: true, product });
  } catch (error: any) {
    console.error("Admin product update error:", error);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

// DELETE product(s) - Supports single ID (?id=...), comma-separated (?ids=...), and JSON body ({ ids: [...] })
export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireAdmin(req, ["SUPER_ADMIN", "MANAGER"]);
    if (auth.errorResponse) return auth.errorResponse;

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const idsParam = searchParams.get("ids");

    let idsToDelete: string[] = [];
    if (idsParam) {
      idsToDelete = idsParam.split(",").map((s) => s.trim()).filter(Boolean);
    } else if (id) {
      idsToDelete = [id.trim()];
    } else {
      try {
        const body = await req.json();
        if (Array.isArray(body?.ids)) {
          idsToDelete = body.ids.map((s: any) => String(s).trim()).filter(Boolean);
        }
      } catch (e) {}
    }

    if (idsToDelete.length === 0) {
      return NextResponse.json({ error: "Product ID(s) required" }, { status: 400 });
    }

    const result = await prisma.product.deleteMany({
      where: {
        id: { in: idsToDelete },
      },
    });

    await logAdminAction({
      adminUsername: auth.admin.username,
      action: "DELETE_PRODUCTS",
      entityType: "Product",
      details: { ids: idsToDelete, deletedCount: result.count },
    });

    return NextResponse.json({
      success: true,
      deletedCount: result.count,
      message: `${result.count} product(s) deleted successfully`,
    });
  } catch (error: any) {
    console.error("Admin product delete error:", error);
    return NextResponse.json({ error: "Failed to delete product(s)" }, { status: 500 });
  }
}
