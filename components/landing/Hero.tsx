"use client";

import { ArrowRight } from "lucide-react";
import { useLang } from "@/context/LanguageContext";

const content = {
  en: {
    eyebrow: "AI-Powered Marketing for Myanmar",
    headline1: "Your brand.",
    headline2: "Elevated by AI.",
    sub: "Stop paying agencies $300–$1,500/month. Social Hub.mm generates every piece of marketing content your business needs — in minutes.",
    cta1: "Start Free Trial",
    cta2: "See How It Works",
    note: "No credit card required · Cancel anytime",
    stats: [
      { num: "500+", label: "Myanmar Businesses" },
      { num: "50K+", label: "Content Pieces Generated" },
      { num: "$1,200", label: "Average Monthly Savings" },
    ],
  },
  mm: {
    eyebrow: "မြန်မာအတွက် AI Marketing Platform",
    headline1: "သင့်ဘရန်ဒ်ကို",
    headline2: "AI ဖြင့် မြင့်တင်ပါ",
    sub: "အေဂျင်စီများကို တစ်လ $300–$1,500 ပေးမနေပါနှင့်။ Social Hub.mm သည် သင့်စီးပွားရေးလိုအပ်သော marketing content အားလုံးကို မိနစ်ပိုင်းအတွင်း ဖန်တီးပေးသည်။",
    cta1: "အခမဲ့ စတင်ကြည့်မည်",
    cta2: "မည်သို့အလုပ်လုပ်သည်ကိုကြည့်မည်",
    note: "ခရက်ဒစ်ကဒ်မလိုပါ · မည်သည့်အချိန်မဆို ပယ်ဖျက်နိုင်သည်",
    stats: [
      { num: "၅၀၀+", label: "မြန်မာစီးပွားရေးများ" },
      { num: "၅ သောင်း+", label: "ဖန်တီးပြီး Content များ" },
      { num: "$1,200", label: "တစ်လ ချွေတာသောပမာဏ" },
    ],
  },
} as const;

export default function Hero() {
  const { lang } = useLang();
  const t = content[lang];
  const isMM = lang === "mm";

  return (
    <section className="relative bg-[#080808] overflow-hidden pt-24 pb-32">
      {/* Subtle radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 60% 50% at 50% 0%, rgba(201,168,76,0.08) 0%, transparent 70%)",
        }}
      />

      <div className="relative max-w-5xl mx-auto px-4 text-center">
        {/* Eyebrow */}
        <div className="inline-flex items-center gap-2 mb-8">
          <span className="h-px w-8" style={{ backgroundColor: "#C9A84C" }} />
          <span
            className={`text-xs font-semibold uppercase tracking-[0.2em] ${isMM ? "font-burmese tracking-normal" : ""}`}
            style={{ color: "#C9A84C" }}
          >
            {t.eyebrow}
          </span>
          <span className="h-px w-8" style={{ backgroundColor: "#C9A84C" }} />
        </div>

        {/* Headline */}
        <h1
          className={`text-6xl md:text-8xl font-bold leading-[1.0] tracking-tight text-white mb-6 ${
            isMM ? "font-burmese leading-relaxed text-5xl md:text-6xl" : ""
          }`}
        >
          {t.headline1}{" "}
          <span
            className="italic"
            style={{
              WebkitTextStroke: "1px #C9A84C",
              color: "transparent",
            }}
          >
            {t.headline2}
          </span>
        </h1>

        {/* Gold divider */}
        <div className="flex items-center justify-center gap-4 my-8">
          <span className="h-px flex-1 max-w-24 bg-[#1e1e1e]" />
          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "#C9A84C" }} />
          <span className="h-px flex-1 max-w-24 bg-[#1e1e1e]" />
        </div>

        {/* Sub */}
        <p
          className={`text-lg md:text-xl text-[#888] max-w-2xl mx-auto leading-relaxed mb-10 ${
            isMM ? "font-burmese" : ""
          }`}
        >
          {t.sub}
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-5">
          <a
            href="/signup"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded text-sm font-semibold text-[#080808] transition-opacity hover:opacity-90"
            style={{ backgroundColor: "#C9A84C" }}
          >
            {t.cta1}
            <ArrowRight className="h-4 w-4" />
          </a>
          <a
            href="#how-it-works"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded text-sm font-semibold text-[#aaa] border border-[#2a2a2a] hover:border-[#C9A84C]/40 hover:text-white transition-all"
          >
            {t.cta2}
          </a>
        </div>

        <p className={`text-xs text-[#555] ${isMM ? "font-burmese" : ""}`}>{t.note}</p>

        {/* Stats */}
        <div className="mt-20 grid grid-cols-3 gap-px bg-[#1a1a1a] rounded-xl overflow-hidden border border-[#1a1a1a]">
          {t.stats.map((stat) => (
            <div key={stat.num} className="bg-[#0d0d0d] py-8 px-4 text-center">
              <div className="text-3xl md:text-4xl font-bold text-white mb-1" style={{ color: "#C9A84C" }}>
                {stat.num}
              </div>
              <div className={`text-xs text-[#666] uppercase tracking-widest ${isMM ? "font-burmese tracking-normal text-sm" : ""}`}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
