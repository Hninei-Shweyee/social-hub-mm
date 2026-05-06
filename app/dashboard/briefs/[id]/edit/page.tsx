import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import BriefWizard from "@/components/briefs/BriefWizard";

export default async function EditBriefPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: brief } = await supabase
    .from("briefs")
    .select("*")
    .eq("id", params.id)
    .eq("user_id", user.id)
    .single();

  if (!brief) notFound();

  const row = brief as {
    id: string;
    business_name: string | null;
    industry: string | null;
    objective: string | null;
    product_type: string | null;
    product_features: string | null;
    product_benefits: string | null;
    why_buy: string | null;
    usp: string | null;
    competitors: string[] | null;
    buyer_persona: Record<string, unknown> | null;
    customer_pain_points: string | null;
    brand_story: string | null;
    brand_tone: string | null;
    primary_color: string | null;
    secondary_color: string | null;
    logo_url: string | null;
    product_photos: string[] | null;
    cta: string | null;
  };

  const initialData = {
    business_name: row.business_name ?? "",
    industry: row.industry ?? "",
    objective: row.objective ? row.objective.split(", ").map((s: string) => s.trim()) : [],
    product_type: row.product_type ?? "",
    product_features: row.product_features ?? "",
    product_benefits: row.product_benefits ?? "",
    why_buy: row.why_buy ?? "",
    usp: row.usp ?? "",
    competitors: row.competitors ?? [],
    buyer_persona: row.buyer_persona as {
      age_min: number;
      age_max: number;
      gender: string;
      locations: string[];
      occupation: string;
      income: string;
      content_language: string;
    } ?? undefined,
    customer_pain_points: row.customer_pain_points ?? "",
    brand_story: row.brand_story ?? "",
    brand_tone: row.brand_tone ?? "",
    primary_color: row.primary_color ?? "#C9A84C",
    secondary_color: row.secondary_color ?? "#080808",
    logo_url: row.logo_url ?? "",
    product_photos: row.product_photos ?? [],
    cta: row.cta ?? "",
  };

  return (
    <BriefWizard
      userId={user.id}
      initialBriefId={row.id}
      initialData={initialData}
    />
  );
}
