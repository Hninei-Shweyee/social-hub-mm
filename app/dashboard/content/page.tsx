import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Sparkles } from "lucide-react";
import Link from "next/link";

export default async function ContentPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: content } = await supabase
    .from("generated_content")
    .select("id, content_type, status, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-xl font-bold text-white">Generated Content</h1>
        <p className="text-sm text-[#555] mt-1">All AI-generated content from your briefs</p>
      </div>

      {content && content.length > 0 ? (
        <div className="rounded-xl border border-[#1e1e1e] bg-[#0f0f0f] divide-y divide-[#141414]">
          {content.map((item) => (
            <div key={item.id} className="flex items-center justify-between px-5 py-4">
              <div className="flex items-center gap-3">
                <Sparkles className="h-4 w-4 flex-shrink-0" style={{ color: "#C9A84C" }} />
                <span className="text-sm text-[#aaa]">
                  {item.content_type?.replace(/_/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase()) ?? "Content"}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs px-2 py-0.5 rounded-full border border-[#2a2a2a] text-[#555]">
                  {item.status}
                </span>
                <span className="text-xs text-[#444]">
                  {new Date(item.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#1e1e1e] border-dashed bg-[#0a0a0a] py-20 text-center">
          <Sparkles className="h-8 w-8 mx-auto mb-3 text-[#2a2a2a]" />
          <h3 className="text-white font-semibold mb-2">No content yet</h3>
          <p className="text-sm text-[#555] mb-4">Create a brief first, then generate content from it.</p>
          <Link
            href="/dashboard/briefs"
            className="text-sm font-medium hover:text-white transition-colors"
            style={{ color: "#C9A84C" }}
          >
            Go to My Briefs →
          </Link>
        </div>
      )}
    </div>
  );
}
