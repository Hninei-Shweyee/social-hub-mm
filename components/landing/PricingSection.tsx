"use client";

import { Check } from "lucide-react";
import { useLang } from "@/context/LanguageContext";

const plans = [
  {
    id: "starter",
    mmk: "20,000",
    popular: false,
    en: {
      name: "Starter",
      tagline: "For businesses just getting started",
      cta: "Start Free Trial",
      features: [
        "20 AI generations/month",
        "Facebook Captions & Posts",
        "TikTok & Reel Scripts",
        "Design Briefs for Canva",
        "Email support",
      ],
    },
    mm: {
      name: "Starter",
      tagline: "စတင်နေသောစီးပွားရေးများအတွက်",
      cta: "အခမဲ့ စတင်မည်",
      features: [
        "တစ်လ AI generation ၂၀ ကြိမ်",
        "ဖေ့ဘုတ် Caption နှင့် ပို့စ်များ",
        "TikTok နှင့် Reel Script များ",
        "Canva ဒီဇိုင်း Brief များ",
        "Email ဖြင့် ကူညီမှု",
      ],
    },
  },
  {
    id: "growth",
    mmk: "55,000",
    popular: true,
    en: {
      name: "Growth",
      tagline: "Most popular for growing businesses",
      cta: "Get Started",
      features: [
        "100 AI generations/month",
        "All Starter features",
        "Brand Strategy Document",
        "30-Day Campaign Calendar",
        "Campaign Strategy (TOFU/MOFU/BOFU)",
        "Priority support",
      ],
    },
    mm: {
      name: "Growth",
      tagline: "ကြီးထွားနေသောစီးပွားရေးများ အများဆုံးရွေးချယ်",
      cta: "စတင်မည်",
      features: [
        "တစ်လ AI generation ၁၀၀ ကြိမ်",
        "Starter အင်္ဂါရပ်အားလုံး",
        "ဘရန်ဒ် Strategy စာတမ်း",
        "၃၀ ရက် Campaign Calendar",
        "Campaign Strategy (TOFU/MOFU/BOFU)",
        "ဦးစားပေး ကူညီမှု",
      ],
    },
  },
  {
    id: "pro",
    mmk: "99,000",
    popular: false,
    en: {
      name: "Pro",
      tagline: "For large businesses & agencies",
      cta: "Contact Sales",
      features: [
        "Unlimited AI generations",
        "All Growth features",
        "AI Video Prompts",
        "Facebook Analytics Reports",
        "Dedicated account support",
      ],
    },
    mm: {
      name: "Pro",
      tagline: "ကြီးမားသောစီးပွားရေးနှင့် အေဂျင်စီများအတွက်",
      cta: "ဆက်သွယ်မည်",
      features: [
        "AI generation အကန့်အသတ်မရှိ",
        "Growth အင်္ဂါရပ်အားလုံး",
        "AI ဗီဒီယို Prompt များ",
        "ဖေ့ဘုတ် Analytics အစီရင်ခံစာ",
        "Dedicated account ကူညီမှု",
      ],
    },
  },
];

const content = {
  en: {
    eyebrow: "Pricing",
    headline: "Invest once. Grow always.",
    sub: "No hidden fees. No long-term contracts. Cancel anytime.",
    popular: "Most Popular",
    perMonth: "MMK / mo",
    note: "All plans include a 7-day free trial. No credit card required.",
  },
  mm: {
    eyebrow: "စျေးနှုန်း",
    headline: "တစ်ကြိမ်ရင်းနှီး၊ အမြဲကြီးထွား",
    sub: "ဝှက်ထားသောကြေးငွေမရှိ၊ ရေရှည်ချုပ်ဆိုမှုမရှိ၊ မည်သည့်အချိန်မဆို ပယ်ဖျက်နိုင်သည်",
    popular: "အရောင်းရဆုံး",
    perMonth: "ကျပ် / လ",
    note: "Plan အားလုံးတွင် ရက် ၇ ရက်အခမဲ့ trial ပါဝင်သည်။ ခရက်ဒစ်ကဒ်မလိုပါ။",
  },
} as const;

export default function PricingSection() {
  const { lang } = useLang();
  const t = content[lang];
  const isMM = lang === "mm";

  return (
    <section className="py-24 px-4 bg-[#080808]" id="pricing">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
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
          <p className={`mt-4 text-[#666] ${isMM ? "font-burmese leading-relaxed" : ""}`}>
            {t.sub}
          </p>
        </div>

        {/* Plans */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto items-stretch">
          {plans.map((plan) => {
            const p = plan[lang];
            return (
              <div
                key={plan.id}
                className={`relative flex flex-col rounded-2xl p-8 transition-all ${
                  plan.popular
                    ? "bg-[#111111] border-2"
                    : "bg-[#0f0f0f] border border-[#1e1e1e] hover:border-[#2a2a2a]"
                }`}
                style={plan.popular ? { borderColor: "#C9A84C" } : {}}
              >
                {plan.popular && (
                  <div
                    className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider"
                    style={{ backgroundColor: "#C9A84C", color: "#080808" }}
                  >
                    {t.popular}
                  </div>
                )}

                <div className="mb-6">
                  <h3
                    className={`text-xl font-bold text-white mb-1 ${
                      isMM ? "font-burmese leading-relaxed" : ""
                    }`}
                  >
                    {p.name}
                  </h3>
                  <p className={`text-xs text-[#555] ${isMM ? "font-burmese leading-relaxed" : ""}`}>
                    {p.tagline}
                  </p>
                </div>

                <div className="mb-8">
                  <span className="text-4xl font-black text-white">{plan.mmk}</span>
                  <span className="text-[#555] text-sm ml-1">{t.perMonth}</span>
                </div>

                <ul className="space-y-3 mb-8 flex-1">
                  {p.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <Check
                        className="h-3.5 w-3.5 mt-0.5 flex-shrink-0"
                        style={{ color: "#C9A84C" }}
                      />
                      <span
                        className={`text-sm text-[#888] ${
                          isMM ? "font-burmese leading-relaxed" : ""
                        }`}
                      >
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                <a
                  href="/signup"
                  className={`block w-full text-center py-3 rounded-lg text-sm font-semibold transition-all ${
                    plan.popular
                      ? "text-[#080808] hover:opacity-90"
                      : "border border-[#2a2a2a] text-[#888] hover:text-white hover:border-[#444]"
                  }`}
                  style={plan.popular ? { backgroundColor: "#C9A84C" } : {}}
                >
                  {p.cta}
                </a>
              </div>
            );
          })}
        </div>

        <p className={`text-center text-xs text-[#444] mt-10 ${isMM ? "font-burmese leading-relaxed" : ""}`}>
          {t.note}
        </p>
      </div>
    </section>
  );
}
