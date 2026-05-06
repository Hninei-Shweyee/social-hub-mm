"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Sparkles,
  Plug,
  BarChart3,
  Settings,
  CreditCard,
  LogOut,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, exact: true },
  { label: "My Briefs", href: "/dashboard/briefs", icon: FileText },
  { label: "Generated Content", href: "/dashboard/content", icon: Sparkles },
  { label: "Integrations", href: "/dashboard/integrations", icon: Plug },
  { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
  { label: "Billing", href: "/dashboard/billing", icon: CreditCard },
];

interface SidebarProps {
  userEmail: string;
  userInitial: string;
}

export default function Sidebar({ userEmail, userInitial }: SidebarProps) {
  const pathname = usePathname();

  function isActive(item: typeof navItems[0]) {
    if (item.exact) return pathname === item.href;
    return pathname.startsWith(item.href);
  }

  return (
    <aside className="w-60 flex-shrink-0 flex flex-col bg-[#0a0a0a] border-r border-[#1a1a1a]">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-[#1a1a1a]">
        <Link href="/" className="flex items-center gap-0.5">
          <span className="text-base font-bold text-white tracking-tight">Social Hub</span>
          <span className="text-base font-bold tracking-tight" style={{ color: "#C9A84C" }}>.mm</span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all relative group"
              style={{
                color: active ? "#ffffff" : "#555",
                backgroundColor: active ? "#161616" : "transparent",
              }}
            >
              {active && (
                <span
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r"
                  style={{ backgroundColor: "#C9A84C" }}
                />
              )}
              <Icon
                className="h-4 w-4 flex-shrink-0 transition-colors"
                style={{ color: active ? "#C9A84C" : "#444" }}
              />
              <span className="group-hover:text-[#aaa] transition-colors" style={{ color: active ? "#fff" : "#555" }}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* User + Sign out */}
      <div className="px-3 py-4 border-t border-[#1a1a1a]">
        <div className="flex items-center gap-3 px-3 py-2 mb-1">
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-[#080808] flex-shrink-0"
            style={{ backgroundColor: "#C9A84C" }}
          >
            {userInitial}
          </div>
          <p className="text-xs text-[#555] truncate flex-1">{userEmail}</p>
        </div>
        <form action="/api/auth/signout" method="POST">
          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#444] hover:text-[#888] hover:bg-[#141414] transition-all">
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
