import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, CreditCard } from "lucide-react";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail || user.email !== adminEmail) {
    redirect("/dashboard/billing");
  }

  return (
    <div className="min-h-screen bg-gray-950 flex">
      {/* Admin sidebar */}
      <aside className="w-60 bg-gray-900 border-r border-gray-800 flex flex-col">
        <div className="p-5 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-indigo-400" />
            <span className="text-sm font-bold text-white">Admin Panel</span>
          </div>
          <div className="text-xs text-gray-500 mt-0.5">Social Hub.mm</div>
        </div>
        <nav className="flex-1 p-3">
          <Link
            href="/admin/payments"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
          >
            <CreditCard className="h-4 w-4" />
            Payments
          </Link>
        </nav>
        <div className="p-4 border-t border-gray-800">
          <Link href="/dashboard/billing" className="text-xs text-gray-500 hover:text-gray-400">
            ← Back to app
          </Link>
        </div>
      </aside>

      <main className="flex-1 overflow-auto bg-gray-50">{children}</main>
    </div>
  );
}
