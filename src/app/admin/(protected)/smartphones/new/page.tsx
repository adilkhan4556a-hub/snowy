import { createServerSupabaseClient } from "@/lib/supabase/server";
import { SmartphoneForm } from "@/components/admin/SmartphoneForm";

export const dynamic = "force-dynamic";

export default async function NewSmartphonePage() {
  const supabase = await createServerSupabaseClient();
  const { data: brands } = supabase
    ? await supabase.from("brands").select("slug, name").order("name", { ascending: true })
    : { data: [] };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Catalog</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
          Add New Smartphone
        </h1>
        <p className="text-sm text-slate-500">
          Add specifications, INR pricing, launch date, images, and merchandising flags.
        </p>
      </div>

      <SmartphoneForm mode="create" brands={brands ?? []} />
    </div>
  );
}
