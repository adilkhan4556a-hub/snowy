import { createServerSupabaseClient } from "@/lib/supabase/server";
import { SmartphonesManager, type AdminPhoneRow } from "@/components/admin/SmartphonesManager";

export const dynamic = "force-dynamic";

export default async function AdminSmartphonesPage() {
  const supabase = await createServerSupabaseClient();
  const { data } = supabase
    ? await supabase
        .from("smartphones")
        .select(
          "id, slug, brand_slug, name, price_inr, mrp_inr, launch_date, status, is_trending, is_featured, is_sponsored, rating, image_url"
        )
        .order("updated_at", { ascending: false })
    : { data: [] };

  return <SmartphonesManager initialPhones={(data ?? []) as AdminPhoneRow[]} />;
}
