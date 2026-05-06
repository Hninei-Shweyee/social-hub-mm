import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { PLAN_CONFIG, type PlanType } from "@/types/database";
import { FileText, Sparkles, Plug, ArrowRight, Clock } from "lucide-react";

export default async function DashboardPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, { data: recentContent }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase
      .from("generated_content")
      .select("id, content_type, status, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const plan = (profile?.plan ?? "free") as PlanType;
  const config = PLAN_CONFIG[plan];
  const used = profile?.generations_used ?? 0;
  const limit = config.limit;
  const usagePct = limit === Infinity ? 0 : Math.min(100, Math.round((used / limit) * 100));

  const planColors: Record<PlanType, string> = {
    free: "#888",
    starter: "#60a5fa",
    growth: "#C9A84C",
    pro: "#a78bfa",
  };

  const quickActions = [
    {
      icon: FileText,
      label: "Create Brief",
      desc: "Tell AI about your business",
      href: "/dashboard/briefs",
    },
    {
      icon: Sparkles,
      label: "View Content",
      desc: "See all generated content",
      href: "/dashboard/content",
    },
    {
      icon: Plug,
      label: "Connect Integrations",
      desc: "Link Canva, Facebook & more",
      href: "/dashboard/integrations",
    },
  ];

  function formatContentType(type: string | null) {
    if (!type) return "Content";
    return type.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  }

  function timeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      {/* Plan status */}
      <div className="rounded-2xl border border-[#1e1e1e] bg-[#0f0f0f] p-6">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="text-xs text-[#555] uppercase tracking-widest mb-1">Current Plan</p>
            <div className="flex items-center gap-2">
              <span
                className="text-2xl font-bold"
                style={{ color: planColors[plan] }}
              >
                {config.label}
              </span>
              {plan === "free" && (
                <span className="text-xs text-[#555] border border-[#2a2a2a] rounded px-2 py-0.5">
                  Trial
                </span>
              )}
            </div>
          </div>
          {plan !== "pro" && (
            <Link
              href="/dashboard/billing"
              className="text-xs font-semibold px-4 py-2 rounded-lg flex-shrink-0 transition-opacity hover:opacity-90"
              style={{ backgroundColor: "#C9A84C20", color: "#C9A84C", border: "1px solid #C9A84C40" }}
            >
              Upgrade
            </Link>
          )}
        </div>

        {/* Usage */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-[#555]">Generations used this month</p>
            <p className="text-xs text-[#888]">
              {used} / {limit === Infinity ? "∞" : limit}
            </p>
          </div>
          <div className="h-1.5 bg-[#1a1a1a] rounded-full overflow-hidden">
            {limit !== Infinity && (
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${usagePct}%`,
                  backgroundColor: usagePct >= 90 ? "#ef4444" : "#C9A84C",
                }}
              />
            )}
            {limit === Infinity && (
              <div className="h-full rounded-full w-full" style={{ backgroundColor: "#C9A84C30" }} />
            )}
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-sm font-semibold text-[#888] uppercase tracking-wider mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className="group rounded-xl border border-[#1e1e1e] bg-[#0f0f0f] p-5 hover:border-[#C9A84C]/30 hover:bg-[#111111] transition-all"
              >
                <div
                  className="inline-flex p-2.5 rounded-lg mb-3 border"
                  style={{ backgroundColor: "#C9A84C10", borderColor: "#C9A84C30" }}
                >
                  <Icon className="h-4 w-4" style={{ color: "#C9A84C" }} />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-white">{action.label}</p>
                    <p className="text-xs text-[#555] mt-0.5">{action.desc}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#333] group-hover:text-[#C9A84C] transition-colors" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent activity */}
      <div>
        <h2 className="text-sm font-semibold text-[#888] uppercase tracking-wider mb-4">Recent Activity</h2>
        <div className="rounded-xl border border-[#1e1e1e] bg-[#0f0f0f] overflow-hidden">
          {recentContent && recentContent.length > 0 ? (
            <div className="divide-y divide-[#141414]">
              {recentContent.map((item) => (
                <div key={item.id} className="flex items-center justify-between px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <Sparkles className="h-3.5 w-3.5 flex-shrink-0" style={{ color: "#C9A84C" }} />
                    <span className="text-sm text-[#888]">{formatContentType(item.content_type)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#444]">
                    <Clock className="h-3 w-3" />
                    {timeAgo(item.created_at)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center">
              <Sparkles className="h-6 w-6 mx-auto mb-3 text-[#2a2a2a]" />
              <p className="text-sm text-[#444]">No content generated yet</p>
              <Link
                href="/dashboard/briefs"
                className="text-xs mt-2 inline-block hover:text-white transition-colors"
                style={{ color: "#C9A84C" }}
              >
                Create your first brief →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
