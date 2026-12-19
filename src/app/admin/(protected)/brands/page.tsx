import { createServerSupabaseClient } from "@/lib/supabase/server";
import { BrandsManager, type AdminBrandRow } from "@/components/admin/BrandsManager";

export const dynamic = "force-dynamic";

export default async function AdminBrandsPage() {
  const supabase = await createServerSupabaseClient();
  const { data } = supabase
    ? await supabase
        .from("brands")
        .select("*")
        .order("display_order", { ascending: true })
        .order("name", { ascending: true })
    : { data: [] };

  return <BrandsManager initialBrands={(data ?? []) as AdminBrandRow[]} />;
}
