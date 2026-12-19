import { createServerSupabaseClient } from "@/lib/supabase/server";
import { FeaturedManager, type FeaturedPhoneItem } from "@/components/admin/FeaturedManager";

export const dynamic = "force-dynamic";

export default async function AdminFeaturedPage() {
  const supabase = await createServerSupabaseClient();
  const { data } = supabase
    ? await supabase
        .from("smartphones")
        .select("id, name, brand_slug, price_inr, is_featured, is_trending, featured_order")
        .order("is_featured", { ascending: false })
        .order("featured_order", { ascending: true })
    : { data: [] };

  return <FeaturedManager initialPhones={(data ?? []) as FeaturedPhoneItem[]} />;
}
