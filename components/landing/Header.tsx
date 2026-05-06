"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useLang } from "@/context/LanguageContext";

const navLabels = {
  en: { features: "Features", pricing: "Pricing", faq: "FAQ", login: "Login", start: "Get Started" },
  mm: { features: "အင်္ဂါရပ်များ", pricing: "စျေးနှုန်း", faq: "မေးခွန်းများ", login: "ဝင်ရောက်မည်", start: "စတင်မည်" },
};

export default function Header() {
  const { lang, setLang } = useLang();
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = navLabels[lang];

  const navLinks = [
    { label: t.features, href: "#features" },
    { label: t.pricing, href: "#pricing" },
    { label: t.faq, href: "#faq" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#1e1e1e] bg-[#080808]/95 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <a href="#" className="flex items-center gap-1">
          <span className="text-lg font-bold tracking-tight text-white">
            Social Hub
          </span>
          <span className="text-lg font-bold tracking-tight" style={{ color: "#C9A84C" }}>.mm</span>
        </a>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`text-sm font-medium text-[#888] hover:text-white transition-colors ${lang === "mm" ? "font-burmese" : ""}`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={() => setLang(lang === "en" ? "mm" : "en")}
            className="text-xs font-medium px-3 py-1.5 rounded border border-[#2a2a2a] text-[#888] hover:text-white hover:border-[#C9A84C]/50 transition-colors"
          >
            {lang === "en" ? "မြန်မာ" : "EN"}
          </button>
          <a
            href="/login"
            className="text-sm font-medium text-[#888] hover:text-white transition-colors px-3 py-1.5"
          >
            {t.login}
          </a>
          <a
            href="/signup"
            className="text-sm font-semibold px-5 py-2 rounded text-[#080808] transition-all hover:opacity-90"
            style={{ backgroundColor: "#C9A84C" }}
          >
            {t.start}
          </a>
        </div>

        {/* Mobile menu */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={() => setLang(lang === "en" ? "mm" : "en")}
            className="text-xs font-medium px-2.5 py-1 rounded border border-[#2a2a2a] text-[#888]"
          >
            {lang === "en" ? "MM" : "EN"}
          </button>
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger className="inline-flex items-center justify-center rounded p-1.5 text-[#888] hover:text-white transition-colors">
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-72 bg-[#0d0d0d] border-l border-[#1e1e1e]">
              <div className="flex flex-col gap-6 mt-8">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-white">
                    Social Hub<span style={{ color: "#C9A84C" }}>.mm</span>
                  </span>
                  <button onClick={() => setMobileOpen(false)}>
                    <X className="h-5 w-5 text-[#888]" />
                  </button>
                </div>
                <nav className="flex flex-col gap-5">
                  {navLinks.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`text-base font-medium text-[#aaa] hover:text-white transition-colors ${lang === "mm" ? "font-burmese" : ""}`}
                    >
                      {link.label}
                    </a>
                  ))}
                </nav>
                <div className="flex flex-col gap-3 pt-4 border-t border-[#1e1e1e]">
                  <a
                    href="/login"
                    className="w-full text-center py-2.5 rounded border border-[#2a2a2a] text-sm font-medium text-[#888] hover:text-white hover:border-[#444] transition-colors"
                  >
                    {t.login}
                  </a>
                  <a
                    href="/signup"
                    className="w-full text-center py-2.5 rounded text-sm font-semibold text-[#080808] transition-opacity hover:opacity-90"
                    style={{ backgroundColor: "#C9A84C" }}
                  >
                    {t.start}
                  </a>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
