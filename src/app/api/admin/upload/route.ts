import { NextResponse } from "next/server";
import { logAdminAction, requireAdminApi } from "@/lib/auth/admin";
import {
  ALLOWED_UPLOAD_MIME_TYPES,
  MAX_UPLOAD_BYTES,
  slugify,
} from "@/lib/validation/admin";

const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export async function POST(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;
  const { supabase, admin } = guard;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart form data." }, { status: 400 });
  }

  const file = formData.get("file");
  const folderRaw = String(formData.get("folder") ?? "smartphones");
  const folder = folderRaw === "articles" ? "articles" : "smartphones";

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Image file is required." }, { status: 400 });
  }

  if (!(ALLOWED_UPLOAD_MIME_TYPES as readonly string[]).includes(file.type)) {
    return NextResponse.json(
      { error: "Only JPG, PNG, WebP, or AVIF images are allowed." },
      { status: 400 }
    );
  }

  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "Image size must be between 1 byte and 5 MB." },
      { status: 400 }
    );
  }

  const baseName = slugify(file.name.replace(/\.[^.]+$/, "")) || "upload";
  const ext = EXT_BY_MIME[file.type] ?? "webp";
  const objectPath = `${folder}/${Date.now()}-${baseName.slice(0, 48)}.${ext}`;

  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await supabase.storage
    .from("smartphone-images")
    .upload(objectPath, buffer, {
      contentType: file.type,
      upsert: false,
      cacheControl: "31536000",
    });

  if (uploadError) {
    return NextResponse.json(
      { error: uploadError.message || "Upload failed. Ensure smartphone-images bucket exists." },
      { status: 500 }
    );
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("smartphone-images").getPublicUrl(objectPath);

  await logAdminAction(supabase, admin, "image.upload", "storage", objectPath, {
    folder,
    mimeType: file.type,
    size: file.size,
  });

  return NextResponse.json({ url: publicUrl, path: objectPath }, { status: 201 });
}
