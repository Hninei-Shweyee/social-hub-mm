import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, FileText, Sparkles, ArrowRight } from "lucide-react";

export default async function OnboardingPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, business_name")
    .eq("id", user.id)
    .single();

  const firstName = profile?.full_name?.split(" ")[0] ?? "there";

  const steps = [
    {
      icon: CheckCircle2,
      label: "Account created",
      done: true,
    },
    {
      icon: FileText,
      label: "Create your first business brief",
      done: false,
    },
    {
      icon: Sparkles,
      label: "Generate your first content",
      done: false,
    },
  ];

  return (
    <div className="min-h-screen bg-[#080808] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 50% 40% at 50% 0%, rgba(201,168,76,0.06) 0%, transparent 70%)",
        }}
      />

      <div className="relative w-full max-w-md text-center">
        {/* Eyebrow */}
        <div className="inline-flex items-center gap-2 mb-6">
          <span className="h-px w-6" style={{ backgroundColor: "#C9A84C" }} />
          <span className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "#C9A84C" }}>
            Welcome
          </span>
          <span className="h-px w-6" style={{ backgroundColor: "#C9A84C" }} />
        </div>

        <h1 className="text-4xl font-bold text-white mb-3">
          Hey {firstName}! 👋
        </h1>

        {profile?.business_name && (
          <p className="text-[#666] text-sm mb-8">
            Your account for <span className="text-[#aaa]">{profile.business_name}</span> is ready.
          </p>
        )}

        {/* Steps */}
        <div className="rounded-2xl border border-[#1e1e1e] bg-[#0f0f0f] p-6 mb-6 text-left space-y-4">
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={i} className="flex items-center gap-4">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border"
                  style={
                    step.done
                      ? { backgroundColor: "#C9A84C20", borderColor: "#C9A84C50" }
                      : { backgroundColor: "#141414", borderColor: "#2a2a2a" }
                  }
                >
                  <Icon
                    className="h-4 w-4"
                    style={{ color: step.done ? "#C9A84C" : "#444" }}
                  />
                </div>
                <span
                  className="text-sm font-medium"
                  style={{ color: step.done ? "#ccc" : "#555" }}
                >
                  {step.label}
                </span>
                {step.done && (
                  <span className="ml-auto text-xs font-semibold" style={{ color: "#C9A84C" }}>
                    Done
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <Link
          href="/dashboard/briefs"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-lg text-sm font-semibold text-[#080808] transition-opacity hover:opacity-90 w-full justify-center"
          style={{ backgroundColor: "#C9A84C" }}
        >
          Create Your First Brief
          <ArrowRight className="h-4 w-4" />
        </Link>

        <Link
          href="/dashboard"
          className="block text-sm text-[#444] hover:text-[#666] transition-colors mt-4"
        >
          Skip for now →
        </Link>
      </div>
    </div>
  );
}
