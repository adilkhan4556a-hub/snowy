import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ArticlesManager, type AdminArticleRow } from "@/components/admin/ArticlesManager";

export const dynamic = "force-dynamic";

export default async function AdminArticlesPage() {
  const supabase = await createServerSupabaseClient();
  const { data } = supabase
    ? await supabase.from("articles").select("*").order("updated_at", { ascending: false })
    : { data: [] };

  return <ArticlesManager initialArticles={(data ?? []) as AdminArticleRow[]} />;
}
