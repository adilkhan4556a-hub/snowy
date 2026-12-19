import { notFound } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { SmartphoneForm } from "@/components/admin/SmartphoneForm";

export const dynamic = "force-dynamic";

export default async function EditSmartphonePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  if (!supabase) notFound();

  const [{ data: phone }, { data: brands }] = await Promise.all([
    supabase.from("smartphones").select("*").eq("id", id).maybeSingle(),
    supabase.from("brands").select("slug, name").order("name", { ascending: true }),
  ]);

  if (!phone) notFound();

  const h = (phone.highlights ?? {}) as Record<string, string | number>;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Edit Smartphone</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
          {phone.name}
        </h1>
        <p className="text-sm text-slate-500">
          Update details, INR pricing, launch date, product image, or sponsor settings.
        </p>
      </div>

      <SmartphoneForm
        mode="edit"
        brands={brands ?? []}
        initial={{
          id: phone.id,
          name: phone.name,
          slug: phone.slug,
          brand_slug: phone.brand_slug,
          tagline: phone.tagline ?? "",
          price_inr: phone.price_inr,
          mrp_inr: phone.mrp_inr,
          launch_date: phone.launch_date,
          status: phone.status,
          rating: Number(phone.rating),
          is_trending: Boolean(phone.is_trending),
          is_featured: Boolean(phone.is_featured),
          is_sponsored: Boolean(phone.is_sponsored),
          featured_order: Number(phone.featured_order ?? 0),
          sponsor_label: phone.sponsor_label ?? "",
          sponsor_notes: phone.sponsor_notes ?? "",
          image_url: phone.image_url ?? "",
          gallery_images: Array.isArray(phone.gallery_images)
            ? phone.gallery_images
            : phone.image_url
            ? [phone.image_url]
            : [],
          video_url: phone.video_url ?? "",
          camera_style: phone.camera_style ?? "samsung-triple",
          best_for_text: Array.isArray(phone.best_for) ? phone.best_for.join(", ") : "",
          pros_text: Array.isArray(phone.pros) ? phone.pros.join("\n") : "",
          cons_text: Array.isArray(phone.cons) ? phone.cons.join("\n") : "",
          highlights_display: String(h.display ?? ""),
          highlights_processor: String(h.processor ?? ""),
          highlights_rear_camera: String(h.rearCamera ?? ""),
          highlights_front_camera: String(h.frontCamera ?? ""),
          highlights_battery: String(h.battery ?? ""),
          highlights_charging: String(h.charging ?? ""),
          highlights_ram_gb: Number(h.ramGb ?? 8),
          highlights_storage_gb: Number(h.storageGb ?? 128),
          highlights_os: String(h.os ?? ""),
        }}
      />
    </div>
  );
}
