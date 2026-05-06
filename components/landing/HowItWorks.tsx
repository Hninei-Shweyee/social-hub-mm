"use client";

import { ClipboardList, Sparkles, TrendingUp } from "lucide-react";
import { useLang } from "@/context/LanguageContext";

const content = {
  en: {
    eyebrow: "How It Works",
    headline: "From brief to content in minutes",
    steps: [
      {
        icon: ClipboardList,
        num: "01",
        title: "Fill Your Business Brief",
        body: "Tell us about your brand, products, target audience, and tone. Takes less than 5 minutes.",
      },
      {
        icon: Sparkles,
        num: "02",
        title: "AI Generates All Your Content",
        body: "Captions, scripts, campaign calendars, and strategy documents — generated and ready in minutes, not weeks.",
      },
      {
        icon: TrendingUp,
        num: "03",
        title: "Post, Grow & Save Money",
        body: "Download your content, post it across your channels, and watch your brand grow at a fraction of agency cost.",
      },
    ],
  },
  mm: {
    eyebrow: "မည်သို့အလုပ်လုပ်သနည်း",
    headline: "Brief မှ content သို့ မိနစ်ပိုင်းအတွင်း",
    steps: [
      {
        icon: ClipboardList,
        num: "၀၁",
        title: "သင့်စီးပွားရေးအကြောင်း ဖြည့်သွင်းပါ",
        body: "သင့်ဘရန်ဒ်၊ ထုတ်ကုန်များ၊ ပစ်မှတ်ပရိသတ်နှင့် ပြောဆိုပုံတို့ကို ဖြည့်သွင်းပါ။ မိနစ် ၅ ခုသာ ကြာသည်။",
      },
      {
        icon: Sparkles,
        num: "၀၂",
        title: "AI သည် သင့်အကြောင်းအရာများကို ဖန်တီးပေးသည်",
        body: "Caption များ၊ script များ၊ campaign calendar များနှင့် strategy စာတမ်းများကို မိနစ်ပိုင်းအတွင်း ဖန်တီးပေးသည်။",
      },
      {
        icon: TrendingUp,
        num: "၀၃",
        title: "ပို့စ်တင်ပြီး ကြီးထွားကာ ငွေချွေတာပါ",
        body: "အကြောင်းအရာများကို ဒေါင်းလုဒ်ဆွဲ၊ channel များတွင်တင်ပြီး သင့်ဘရန်ဒ် ကြီးထွားလာသည်ကို ကြည့်ပါ — အေဂျင်စီဈေးနှုန်းထက် ဆိုးဝါးစွာ သက်သာသည်။",
      },
    ],
  },
} as const;

export default function HowItWorks() {
  const { lang } = useLang();
  const t = content[lang];
  const isMM = lang === "mm";

  return (
    <section className="py-24 px-4 bg-[#080808]" id="how-it-works">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-20">
          <span
            className={`text-xs font-semibold uppercase tracking-[0.2em] ${isMM ? "font-burmese tracking-normal" : ""}`}
            style={{ color: "#C9A84C" }}
          >
            {t.eyebrow}
          </span>
          <h2
            className={`mt-4 text-4xl md:text-5xl font-bold text-white ${
              isMM ? "font-burmese leading-relaxed text-3xl md:text-4xl" : ""
            }`}
          >
            {t.headline}
          </h2>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 md:gap-px bg-transparent md:bg-[#1a1a1a] rounded-2xl overflow-hidden border border-transparent md:border-[#1a1a1a]">
          {t.steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="relative bg-[#080808] md:bg-[#0a0a0a] p-10 md:p-12 flex flex-col border border-[#1a1a1a] md:border-none mb-4 md:mb-0 rounded-2xl md:rounded-none"
              >
                {/* Step number */}
                <div
                  className="text-8xl font-black mb-6 leading-none select-none"
                  style={{ color: "#141414" }}
                >
                  {step.num}
                </div>

                {/* Icon */}
                <div
                  className="inline-flex p-3 rounded-lg mb-5 w-fit border"
                  style={{ borderColor: "#C9A84C40", backgroundColor: "#C9A84C10" }}
                >
                  <Icon className="h-5 w-5" style={{ color: "#C9A84C" }} />
                </div>

                <h3
                  className={`text-xl font-bold text-white mb-3 ${
                    isMM ? "font-burmese leading-relaxed text-lg" : ""
                  }`}
                >
                  {step.title}
                </h3>
                <p className={`text-[#666] leading-relaxed text-sm ${isMM ? "font-burmese" : ""}`}>
                  {step.body}
                </p>

                {/* Connector dot on desktop */}
                {idx < 2 && (
                  <div className="hidden md:flex absolute top-1/2 -right-3 z-10 items-center justify-center w-6 h-6 rounded-full border-2 border-[#080808] bg-[#1e1e1e]">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: "#C9A84C" }} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
