import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getSupabaseAdmin } from "@/lib/supabase";

const BUCKET_NAME = "product-images";
const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

export async function POST(req: Request) {
  try {
    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      return NextResponse.json(
        { success: false, error: "Admin authentication required" },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, error: "Image file is required" },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: "Unsupported image format. Use JPG, PNG, WebP, GIF, or AVIF.",
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { success: false, error: "Image must be smaller than 4 MB" },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const supabase = getSupabaseAdmin();
    if (supabase) {
      // Ensure bucket exists (best-effort; requires service role key)
      await supabase.storage.createBucket(BUCKET_NAME, { public: true }).catch(() => {});

      const ext = file.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || "jpg";
      const filePath = `uploads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(filePath, buffer, {
          contentType: file.type,
          upsert: false,
        });

      if (!uploadError) {
        const { data: publicUrlData } = supabase.storage
          .from(BUCKET_NAME)
          .getPublicUrl(filePath);
        return NextResponse.json({
          success: true,
          source: "supabase",
          url: publicUrlData.publicUrl,
        });
      }

      // If Supabase storage fails (e.g. anon key without storage policy), fallback for small images
      if (file.size <= 1024 * 1024) {
        const dataUrl = `data:${file.type};base64,${buffer.toString("base64")}`;
        return NextResponse.json({
          success: true,
          source: "inline-fallback",
          warning: `Supabase Storage upload failed (${uploadError.message}); stored inline image fallback.`,
          url: dataUrl,
        });
      }

      return NextResponse.json(
        {
          success: false,
          error: `Supabase Storage upload failed: ${uploadError.message}. Paste an image URL instead or configure the '${BUCKET_NAME}' bucket.`,
        },
        { status: 500 }
      );
    }

    // Local / unconfigured mode fallback for images <= 1MB
    if (file.size > 1024 * 1024) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Without Supabase Storage configured, uploaded images must be under 1 MB (or paste an image URL).",
        },
        { status: 400 }
      );
    }

    const dataUrl = `data:${file.type};base64,${buffer.toString("base64")}`;
    return NextResponse.json({
      success: true,
      source: "inline-fallback",
      url: dataUrl,
    });
  } catch (error) {
    console.error("POST /api/upload error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to upload image" },
      { status: 500 }
    );
  }
}
