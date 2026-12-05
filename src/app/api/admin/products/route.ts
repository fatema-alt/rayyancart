import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminToken } from "@/lib/auth";

// GET all products for admin
export async function GET(req: NextRequest) {
  try {
    const authCookie = req.cookies.get("rayyan_admin_auth")?.value;
    const admin = await verifyAdminToken(authCookie);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const products = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, products });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// CREATE new product with full fields
export async function POST(req: NextRequest) {
  try {
    const authCookie = req.cookies.get("rayyan_admin_auth")?.value;
    const admin = await verifyAdminToken(authCookie);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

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
    } = body;

    if (!name || price === undefined) {
      return NextResponse.json({ error: "Product name and price are required" }, { status: 400 });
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

    const product = await prisma.product.create({
      data: {
        name,
        slug: finalSlug,
        price: Number(price),
        compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
        category: category || "baby",
        subCategory: subCategory || null,
        stock: stock !== undefined ? Number(stock) : 50,
        images: typeof images === "string" ? images : JSON.stringify(images || []),
        description: description || "",
        sizes: sizes || "",
        colors: colors || "",
        isFeatured: isFeatured !== undefined ? Boolean(isFeatured) : true,
        metaTitle: metaTitle || null,
        metaDesc: metaDesc || null,
        videoUrl: videoUrl || null,
      },
    });

    return NextResponse.json({ success: true, product });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// UPDATE existing product
export async function PUT(req: NextRequest) {
  try {
    const authCookie = req.cookies.get("rayyan_admin_auth")?.value;
    const admin = await verifyAdminToken(authCookie);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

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
    } = body;

    if (!id) {
      return NextResponse.json({ error: "Product ID is required for update" }, { status: 400 });
    }

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (slug !== undefined) updateData.slug = slug;
    if (price !== undefined) updateData.price = Number(price);
    if (compareAtPrice !== undefined) updateData.compareAtPrice = compareAtPrice ? Number(compareAtPrice) : null;
    if (category !== undefined) updateData.category = category;
    if (subCategory !== undefined) updateData.subCategory = subCategory || null;
    if (stock !== undefined) updateData.stock = Number(stock);
    if (images !== undefined) updateData.images = typeof images === "string" ? images : JSON.stringify(images);
    if (description !== undefined) updateData.description = description;
    if (sizes !== undefined) updateData.sizes = sizes;
    if (colors !== undefined) updateData.colors = colors;
    if (isFeatured !== undefined) updateData.isFeatured = Boolean(isFeatured);
    if (metaTitle !== undefined) updateData.metaTitle = metaTitle || null;
    if (metaDesc !== undefined) updateData.metaDesc = metaDesc || null;
    if (videoUrl !== undefined) updateData.videoUrl = videoUrl || null;

    const product = await prisma.product.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ success: true, product });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE product(s) - Supports single ID (?id=...), comma-separated (?ids=...), and JSON body ({ ids: [...] })
export async function DELETE(req: NextRequest) {
  try {
    const authCookie = req.cookies.get("rayyan_admin_auth")?.value;
    const admin = await verifyAdminToken(authCookie);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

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

    return NextResponse.json({
      success: true,
      deletedCount: result.count,
      message: `${result.count} product(s) deleted successfully`,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
