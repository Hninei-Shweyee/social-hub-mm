import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Edit } from "lucide-react";
import GenerationHub from "@/components/briefs/GenerationHub";

const PLAN_LIMITS: Record<string, number> = {
  free: 5,
  starter: 20,
  growth: 100,
  pro: 999999,
};

export default async function BriefDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [briefRes, contentRes, profileRes] = await Promise.all([
    supabase.from("briefs").select("*").eq("id", params.id).eq("user_id", user.id).single(),
    supabase
      .from("generated_content")
      .select("content_type, content_data")
      .eq("brief_id", params.id)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase.from("profiles").select("plan, generations_used").eq("id", user.id).single(),
  ]);

  if (!briefRes.data) notFound();

  const brief = briefRes.data as Record<string, unknown>;
  const profile = profileRes.data as { plan: string; generations_used: number } | null;

  // Latest generated content per type
  const existingContent: Record<string, unknown> = {};
  for (const row of (contentRes.data ?? []) as {
    content_type: string;
    content_data: unknown;
  }[]) {
    if (!existingContent[row.content_type]) {
      existingContent[row.content_type] = row.content_data;
    }
  }

  const plan = profile?.plan ?? "free";
  const generationsUsed = profile?.generations_used ?? 0;
  const generationsLimit = PLAN_LIMITS[plan] ?? 5;

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Breadcrumb */}
      <div className="mb-5">
        <Link
          href="/dashboard/briefs"
          className="inline-flex items-center gap-1 text-xs text-[#555] hover:text-[#aaa] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          My Briefs
        </Link>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-6 gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">
            {(brief.business_name as string) ?? "Untitled Brief"}
          </h1>
          <p className="text-xs text-[#555] mt-1">
            {brief.industry as string}
            {brief.industry ? " · " : ""}
            Created {new Date(brief.created_at as string).toLocaleDateString()}
          </p>
        </div>
        <Link
          href={`/dashboard/briefs/${params.id}/edit`}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border border-[#2a2a2a] text-[#aaa] hover:text-white hover:border-[#444] transition-all flex-shrink-0"
        >
          <Edit className="h-3.5 w-3.5" />
          Edit Brief
        </Link>
      </div>

      <GenerationHub
        briefId={params.id}
        briefName={(brief.business_name as string) ?? "brief"}
        existingContent={existingContent}
        generationsUsed={generationsUsed}
        generationsLimit={generationsLimit}
      />
    </div>
  );
}
