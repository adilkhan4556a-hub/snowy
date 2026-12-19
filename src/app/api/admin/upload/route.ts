import { NextResponse } from "next/server";
import { logAdminAction, requireAdminApi } from "@/lib/auth/admin";
import {
  ALLOWED_UPLOAD_MIME_TYPES,
  ALLOWED_VIDEO_MIME_TYPES,
  MAX_UPLOAD_BYTES,
  MAX_VIDEO_UPLOAD_BYTES,
  slugify,
} from "@/lib/validation/admin";

const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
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
  const folder =
    folderRaw === "articles"
      ? "articles"
      : folderRaw === "videos"
      ? "videos"
      : "smartphones";

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "File is required." }, { status: 400 });
  }

  const isImage = (ALLOWED_UPLOAD_MIME_TYPES as readonly string[]).includes(file.type);
  const isVideo = (ALLOWED_VIDEO_MIME_TYPES as readonly string[]).includes(file.type);

  if (!isImage && !isVideo) {
    return NextResponse.json(
      {
        error:
          "Only JPG, PNG, WebP, AVIF images or MP4, WebM, MOV videos are allowed.",
      },
      { status: 400 }
    );
  }

  if (isImage && (file.size <= 0 || file.size > MAX_UPLOAD_BYTES)) {
    return NextResponse.json(
      { error: "Image size must be between 1 byte and 5 MB." },
      { status: 400 }
    );
  }

  if (isVideo && (file.size <= 0 || file.size > MAX_VIDEO_UPLOAD_BYTES)) {
    return NextResponse.json(
      { error: "Video size must be between 1 byte and 50 MB." },
      { status: 400 }
    );
  }

  const targetFolder = isVideo ? "videos" : folder;
  const baseName = slugify(file.name.replace(/\.[^.]+$/, "")) || (isVideo ? "video" : "photo");
  const ext = EXT_BY_MIME[file.type] ?? (isVideo ? "mp4" : "webp");
  const objectPath = `${targetFolder}/${Date.now()}-${baseName.slice(0, 48)}.${ext}`;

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
      {
        error:
          uploadError.message ||
          "Upload failed. Ensure smartphone-images bucket allows this media type.",
      },
      { status: 500 }
    );
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("smartphone-images").getPublicUrl(objectPath);

  await logAdminAction(supabase, admin, isVideo ? "video.upload" : "image.upload", "storage", objectPath, {
    folder: targetFolder,
    mimeType: file.type,
    size: file.size,
  });

  return NextResponse.json(
    { url: publicUrl, path: objectPath, kind: isVideo ? "video" : "image" },
    { status: 201 }
  );
}
