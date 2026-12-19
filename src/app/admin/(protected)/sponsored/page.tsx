import { createServerSupabaseClient } from "@/lib/supabase/server";
import { SponsoredManager, type SponsoredRow } from "@/components/admin/SponsoredManager";

export const dynamic = "force-dynamic";

export default async function AdminSponsoredPage() {
  const supabase = await createServerSupabaseClient();
  const { data } = supabase
    ? await supabase
        .from("smartphones")
        .select("id, name, brand_slug, is_sponsored, sponsor_label, sponsor_notes")
        .order("is_sponsored", { ascending: false })
        .order("name", { ascending: true })
    : { data: [] };

  return <SponsoredManager initialPhones={(data ?? []) as SponsoredRow[]} />;
}
