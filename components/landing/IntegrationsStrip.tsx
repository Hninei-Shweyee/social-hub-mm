"use client";

import { useLang } from "@/context/LanguageContext";

const integrations = [
  { emoji: "🎨", name: "Canva" },
  { emoji: "📊", name: "Google Sheets" },
  { emoji: "✈️", name: "Telegram" },
  { emoji: "📘", name: "Facebook" },
];

const content = {
  en: {
    label: "Works with the tools you already use",
    sub: "Export your content directly to your favourite apps",
  },
  mm: {
    label: "သင်အသုံးပြုနေသည့် tools များနှင့် အလုပ်လုပ်သည်",
    sub: "သင်နှစ်သက်ရာ app များသို့ content တိုက်ရိုက်ပို့ပါ",
  },
} as const;

export default function IntegrationsStrip() {
  const { lang } = useLang();
  const t = content[lang];
  const isMM = lang === "mm";

  return (
    <section className="py-16 px-4 bg-[#080808] border-y border-[#161616]">
      <div className="max-w-7xl mx-auto text-center">
        <p
          className={`text-xs font-semibold uppercase tracking-[0.15em] mb-2 ${isMM ? "font-burmese tracking-normal" : ""}`}
          style={{ color: "#C9A84C" }}
        >
          {t.label}
        </p>
        <p className={`text-sm text-[#555] mb-10 ${isMM ? "font-burmese leading-relaxed" : ""}`}>
          {t.sub}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {integrations.map((item) => (
            <div
              key={item.name}
              className="flex items-center gap-2.5 px-5 py-3 rounded-full border border-[#1e1e1e] bg-[#0f0f0f] hover:border-[#C9A84C]/30 hover:bg-[#141414] transition-all cursor-default"
            >
              <span className="text-lg leading-none">{item.emoji}</span>
              <span className="text-sm font-medium text-[#888]">{item.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
