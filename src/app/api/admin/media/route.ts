import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminGuard";
import { writeFile, mkdir, unlink } from "fs/promises";
import path from "path";

// Disallow .svg uploads to prevent same-origin Stored XSS
const ALLOWED_EXTENSIONS = new Set([
  ".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif", ".mp4", ".webm", ".mov", ".json",
]);
const MAX_VIDEO_BYTES = 25 * 1024 * 1024;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function validateMagicBytes(ext: string, buf: Buffer): boolean {
  if (ext === ".jpg" || ext === ".jpeg") {
    return buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (ext === ".png") {
    return (
      buf.length >= 8 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  if (ext === ".gif") {
    const header = buf.subarray(0, 6).toString("ascii");
    return header === "GIF87a" || header === "GIF89a";
  }
  if (ext === ".webp") {
    return (
      buf.length >= 12 &&
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (ext === ".avif") {
    return buf.length >= 12 && buf.subarray(4, 8).toString("ascii") === "ftyp";
  }
  if (ext === ".json") {
    try {
      const parsed = JSON.parse(buf.toString("utf8"));
      return typeof parsed === "object" && parsed !== null;
    } catch {
      return false;
    }
  }
  return true;
}

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdmin(req, ["SUPER_ADMIN", "MANAGER"]);
    if (auth.errorResponse) return auth.errorResponse;

    const type = req.nextUrl.searchParams.get("type");
    const where: any = {};
    if (type && type !== "ALL") {
      where.type = type.toUpperCase();
    }

    const assets = await prisma.mediaAsset.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 150,
    });

    return NextResponse.json({ success: true, assets });
  } catch (err: any) {
    console.error("Media fetch error:", err);
    return NextResponse.json({ success: false, message: "Failed to load media" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdmin(req, ["SUPER_ADMIN", "MANAGER"]);
    if (auth.errorResponse) return auth.errorResponse;

    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const body = await req.json();
      const { title, url, type, category } = body;

      if (!url || !title) {
        return NextResponse.json({ success: false, message: "Title and URL are required." }, { status: 400 });
      }

      const cleanUrl = String(url).trim();
      if (!/^https?:\/\//i.test(cleanUrl) && !cleanUrl.startsWith("/")) {
        return NextResponse.json({ success: false, message: "Invalid URL protocol." }, { status: 400 });
      }

      let detectedType = (type || "IMAGE").toUpperCase();
      const lower = cleanUrl.toLowerCase();
      if (lower.endsWith(".mp4") || lower.endsWith(".webm") || lower.includes("youtube") || lower.includes("vimeo")) {
        detectedType = "VIDEO";
      } else if (lower.endsWith(".gif")) {
        detectedType = "GIF";
      } else if (lower.endsWith(".json") || lower.includes("lottiefiles")) {
        detectedType = "LOTTIE";
      }

      const asset = await prisma.mediaAsset.create({
        data: {
          title: String(title).trim().slice(0, 150),
          url: cleanUrl,
          type: detectedType,
          category: category || "GENERAL",
        },
      });

      return NextResponse.json({ success: true, asset });
    }

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;
      const title = (formData.get("title") as string) || file?.name || "Uploaded Asset";
      const category = (formData.get("category") as string) || "GENERAL";

      if (!file) {
        return NextResponse.json({ success: false, message: "No file uploaded." }, { status: 400 });
      }

      const origName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const ext = path.extname(origName).toLowerCase();

      if (!ALLOWED_EXTENSIONS.has(ext)) {
        return NextResponse.json({ success: false, message: `Unsupported file extension: ${ext}` }, { status: 400 });
      }

      const isVideo = [".mp4", ".webm", ".mov"].includes(ext);
      const maxSize = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
      if (file.size > maxSize) {
        return NextResponse.json(
          { success: false, message: `File exceeds limit (${Math.round(maxSize / (1024 * 1024))} MB).` },
          { status: 400 }
        );
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      if (!validateMagicBytes(ext, buffer)) {
        return NextResponse.json(
          { success: false, message: "File content does not match its declared file extension." },
          { status: 400 }
        );
      }

      const uploadDir = path.join(process.cwd(), "public", "uploads");
      await mkdir(uploadDir, { recursive: true });

      const uniqueFileName = `${Date.now()}_${origName}`;
      const filePath = path.join(uploadDir, uniqueFileName);

      await writeFile(filePath, buffer);

      const publicUrl = `/uploads/${uniqueFileName}`;

      let detectedType = "IMAGE";
      if (isVideo) {
        detectedType = "VIDEO";
      } else if (ext === ".gif") {
        detectedType = "GIF";
      } else if (ext === ".json") {
        detectedType = "LOTTIE";
      }

      const asset = await prisma.mediaAsset.create({
        data: {
          title: String(title).trim().slice(0, 150),
          url: publicUrl,
          type: detectedType,
          mimeType: file.type || undefined,
          fileSize: buffer.length,
          category,
        },
      });

      return NextResponse.json({ success: true, asset });
    }

    return NextResponse.json({ success: false, message: "Unsupported Content-Type" }, { status: 400 });
  } catch (err: any) {
    console.error("Media upload error:", err);
    return NextResponse.json({ success: false, message: "Failed to upload media" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireAdmin(req, ["SUPER_ADMIN", "MANAGER"]);
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await req.json();
    if (!id) {
      return NextResponse.json({ success: false, message: "Asset ID required" }, { status: 400 });
    }

    const asset = await prisma.mediaAsset.findUnique({ where: { id } });
    if (!asset) {
      return NextResponse.json({ success: false, message: "Asset not found" }, { status: 404 });
    }

    if (asset.url.startsWith("/uploads/")) {
      try {
        const uploadsRoot = path.resolve(process.cwd(), "public", "uploads");
        const localPath = path.resolve(process.cwd(), "public", asset.url.replace(/^\/+/, ""));
        if (localPath.startsWith(uploadsRoot)) {
          await unlink(localPath);
        }
      } catch {}
    }

    await prisma.mediaAsset.delete({ where: { id } });

    return NextResponse.json({ success: true, message: "Asset deleted successfully." });
  } catch (err: any) {
    console.error("Media delete error:", err);
    return NextResponse.json({ success: false, message: "Failed to delete media" }, { status: 500 });
  }
}
