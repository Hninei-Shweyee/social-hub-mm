"use client";

import { Bell } from "lucide-react";
import { useLang } from "@/context/LanguageContext";

interface TopBarProps {
  businessName: string | null;
  pageTitle?: string;
}

export default function TopBar({ businessName, pageTitle }: TopBarProps) {
  const { lang, setLang } = useLang();

  return (
    <header className="h-14 flex items-center justify-between px-6 border-b border-[#1a1a1a] bg-[#080808] flex-shrink-0">
      <div>
        {pageTitle ? (
          <h1 className="text-sm font-semibold text-white">{pageTitle}</h1>
        ) : (
          <p className="text-sm text-[#555]">
            {businessName ? (
              <span className="text-[#888]">{businessName}</span>
            ) : (
              "Dashboard"
            )}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => setLang(lang === "en" ? "mm" : "en")}
          className="text-xs font-medium px-2.5 py-1 rounded border border-[#1e1e1e] text-[#555] hover:text-white hover:border-[#2a2a2a] transition-colors"
        >
          {lang === "en" ? "မြန်မာ" : "EN"}
        </button>
        <button className="relative p-1.5 text-[#444] hover:text-[#888] transition-colors rounded">
          <Bell className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
