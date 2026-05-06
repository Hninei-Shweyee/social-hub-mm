import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function SettingsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, business_name, email, plan")
    .eq("id", user.id)
    .single();

  const rows = [
    { label: "Full Name", value: profile?.full_name ?? "—" },
    { label: "Business Name", value: profile?.business_name ?? "—" },
    { label: "Email", value: profile?.email ?? user.email ?? "—" },
    { label: "Current Plan", value: (profile?.plan ?? "free").charAt(0).toUpperCase() + (profile?.plan ?? "free").slice(1) },
  ];

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-xl font-bold text-white">Settings</h1>
        <p className="text-sm text-[#555] mt-1">Manage your account details</p>
      </div>

      <div className="rounded-xl border border-[#1e1e1e] bg-[#0f0f0f] divide-y divide-[#141414]">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between px-5 py-4">
            <span className="text-xs text-[#555] uppercase tracking-wider">{row.label}</span>
            <span className="text-sm text-[#aaa]">{row.value}</span>
          </div>
        ))}
      </div>

      <p className="text-xs text-[#333] mt-6 text-center">
        Profile editing coming soon. To change your plan, visit{" "}
        <Link href="/dashboard/billing" className="hover:text-[#555] transition-colors" style={{ color: "#C9A84C" }}>
          Billing
        </Link>.
      </p>
    </div>
  );
}
