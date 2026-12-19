import { createServerSupabaseClient } from "@/lib/supabase/server";
import { LaunchesManager, type LaunchRow } from "@/components/admin/LaunchesManager";

export const dynamic = "force-dynamic";

export default async function AdminLaunchesPage() {
  const supabase = await createServerSupabaseClient();
  const { data } = supabase
    ? await supabase
        .from("smartphones")
        .select("id, name, brand_slug, launch_date, status")
        .order("launch_date", { ascending: false })
    : { data: [] };

  return <LaunchesManager initialPhones={(data ?? []) as LaunchRow[]} />;
}
