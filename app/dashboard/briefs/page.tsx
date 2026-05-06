import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { FileText, Plus, Edit, Eye, Trash2 } from "lucide-react";
import DeleteBriefButton from "@/components/briefs/DeleteBriefButton";

export default async function BriefsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: briefs } = await supabase
    .from("briefs")
    .select("id, business_name, industry, objective, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const rows = (briefs ?? []) as {
    id: string;
    business_name: string | null;
    industry: string | null;
    objective: string | null;
    created_at: string;
  }[];

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-bold text-white">My Briefs</h1>
          <p className="text-sm text-[#555] mt-1">Your saved business briefs for AI content generation</p>
        </div>
        <Link
          href="/dashboard/briefs/new"
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-[#080808] transition-opacity hover:opacity-90"
          style={{ backgroundColor: "#C9A84C" }}
        >
          <Plus className="h-4 w-4" />
          New Brief
        </Link>
      </div>

      {rows.length > 0 ? (
        <div className="rounded-xl border border-[#1e1e1e] bg-[#0f0f0f] divide-y divide-[#141414]">
          {rows.map((brief) => (
            <div key={brief.id} className="flex items-center justify-between px-5 py-4 gap-4">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 border mt-0.5"
                  style={{ backgroundColor: "#C9A84C10", borderColor: "#C9A84C30" }}
                >
                  <FileText className="h-4 w-4" style={{ color: "#C9A84C" }} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate">
                    {brief.business_name ?? "Untitled Brief"}
                  </p>
                  <p className="text-xs text-[#555] mt-0.5 truncate">
                    {[brief.industry, brief.objective?.split(",")[0]?.trim()].filter(Boolean).join(" · ") || "No details yet"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 flex-shrink-0">
                <span className="text-xs text-[#444] mr-2 hidden sm:block">
                  {new Date(brief.created_at).toLocaleDateString()}
                </span>
                <Link
                  href={`/dashboard/briefs/${brief.id}`}
                  className="p-2 rounded-lg text-[#555] hover:text-white hover:bg-[#1a1a1a] transition-all"
                  title="View"
                >
                  <Eye className="h-4 w-4" />
                </Link>
                <Link
                  href={`/dashboard/briefs/${brief.id}/edit`}
                  className="p-2 rounded-lg text-[#555] hover:text-white hover:bg-[#1a1a1a] transition-all"
                  title="Edit"
                >
                  <Edit className="h-4 w-4" />
                </Link>
                <DeleteBriefButton briefId={brief.id} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#1e1e1e] border-dashed bg-[#0a0a0a] py-20 text-center">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 border"
            style={{ backgroundColor: "#C9A84C10", borderColor: "#C9A84C30" }}
          >
            <FileText className="h-6 w-6" style={{ color: "#C9A84C" }} />
          </div>
          <h3 className="text-white font-semibold mb-2">No briefs yet</h3>
          <p className="text-sm text-[#555] max-w-xs mx-auto mb-6">
            Create a business brief and our AI will use it to generate content tailored to your brand.
          </p>
          <Link
            href="/dashboard/briefs/new"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold text-[#080808] transition-opacity hover:opacity-90"
            style={{ backgroundColor: "#C9A84C" }}
          >
            <Plus className="h-4 w-4" />
            Create Your First Brief
          </Link>
        </div>
      )}
    </div>
  );
}
