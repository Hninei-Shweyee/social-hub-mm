import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Sidebar from "@/components/dashboard/Sidebar";
import TopBar from "@/components/dashboard/TopBar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("business_name, full_name")
    .eq("id", user.id)
    .single();

  const userInitial = (profile?.full_name?.[0] ?? user.email?.[0] ?? "U").toUpperCase();

  return (
    <div className="min-h-screen bg-[#080808] flex">
      <Sidebar
        userEmail={user.email ?? ""}
        userInitial={userInitial}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar businessName={profile?.business_name ?? null} />
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
