"use client";

import {
  MessageSquare,
  Video,
  Palette,
  BookOpen,
  Calendar,
  Target,
  Clapperboard,
  BarChart3,
} from "lucide-react";
import { useLang } from "@/context/LanguageContext";

const features = [
  {
    icon: MessageSquare,
    en: { title: "Facebook Captions & Posts", body: "Scroll-stopping captions tailored to Myanmar audiences." },
    mm: { title: "ဖေ့ဘုတ် Caption နှင့် ပို့စ်များ", body: "မြန်မာပရိသတ်အတွက် ဆွဲဆောင်မှုရှိသော caption များ" },
  },
  {
    icon: Video,
    en: { title: "TikTok & Reel Scripts", body: "Viral-worthy scripts with hooks, body, and CTA built in." },
    mm: { title: "TikTok နှင့် Reel Script များ", body: "Hook၊ body နှင့် CTA ပါဝင်သော script များ" },
  },
  {
    icon: Palette,
    en: { title: "Design Briefs for Canva", body: "Detailed design directions so you can create graphics fast." },
    mm: { title: "Canva ဒီဇိုင်း Brief များ", body: "မြန်မြန်ဆန်ဆန် ဂရပ်ဖစ်ဖန်တီးရန် ညွှန်ကြားချက်များ" },
  },
  {
    icon: BookOpen,
    en: { title: "Brand Strategy Document", body: "Full brand guide — voice, positioning, and key messages." },
    mm: { title: "ဘရန်ဒ် Strategy စာတမ်း", body: "voice၊ positioning နှင့် မက်ဆေ့ချ်များပါဝင်သော brand guide" },
  },
  {
    icon: Calendar,
    en: { title: "30-Day Campaign Calendar", body: "A full month of content mapped to your business goals." },
    mm: { title: "၃၀ ရက် Campaign Calendar", body: "သင့်ရည်မှန်းချက်နှင့် ဆက်စပ်သော တစ်လစာ content idea များ" },
  },
  {
    icon: Target,
    en: { title: "Campaign Strategy", body: "Full-funnel plans that move buyers from awareness to purchase." },
    mm: { title: "Campaign Strategy", body: "ဝယ်သူများကို ဝယ်ယူမှုအထိ ဦးတည်သော full-funnel စီမံချက်" },
  },
  {
    icon: Clapperboard,
    en: { title: "AI Video Prompts", body: "Ready-to-use prompts for Sora, Runway, and Kling." },
    mm: { title: "AI ဗီဒီယို Prompt များ", body: "Sora၊ Runway နှင့် Kling အတွက် prompt များ" },
  },
  {
    icon: BarChart3,
    comingSoon: true,
    en: { title: "Facebook Analytics Report", body: "Automated monthly performance reports with recommendations." },
    mm: { title: "ဖေ့ဘုတ် Analytics အစီရင်ခံစာ", body: "အလိုအလျောက် လစဉ်စွမ်းဆောင်ရည်အစီရင်ခံစာ" },
  },
];

const content = {
  en: {
    eyebrow: "Features",
    headline: "Everything your brand needs to dominate online",
    sub: "8 AI-powered tools. One subscription. No extra apps.",
  },
  mm: {
    eyebrow: "အင်္ဂါရပ်များ",
    headline: "သင့်ဘရန်ဒ် online တွင်ကြီးထွားရန် လိုအပ်သောအရာများ",
    sub: "AI tool ၈ ခု၊ subscription တစ်ခုတည်း၊ အပိုအက်ပ်မလိုပါ",
  },
} as const;

export default function FeaturesGrid() {
  const { lang } = useLang();
  const t = content[lang];
  const isMM = lang === "mm";

  return (
    <section className="py-24 px-4 bg-[#0d0d0d]" id="features">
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
            className={`mt-4 text-4xl md:text-5xl font-bold text-white max-w-2xl mx-auto leading-tight ${
              isMM ? "font-burmese leading-relaxed text-3xl md:text-4xl" : ""
            }`}
          >
            {t.headline}
          </h2>
          <p className={`mt-4 text-[#666] ${isMM ? "font-burmese leading-relaxed" : ""}`}>
            {t.sub}
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((feature) => {
            const Icon = feature.icon;
            const text = feature[lang];
            return (
              <div
                key={feature.en.title}
                className="group relative rounded-xl bg-[#111111] border border-[#1e1e1e] p-6 hover:border-[#C9A84C]/40 transition-all duration-300 flex flex-col"
              >
                {feature.comingSoon && (
                  <span
                    className="absolute top-4 right-4 text-[10px] font-semibold px-2 py-0.5 rounded-full border"
                    style={{ color: "#C9A84C", borderColor: "#C9A84C40", backgroundColor: "#C9A84C10" }}
                  >
                    {lang === "mm" ? "မကြာမီ" : "Coming Soon"}
                  </span>
                )}

                <div
                  className="inline-flex p-2.5 rounded-lg mb-4 w-fit border"
                  style={{ borderColor: "#C9A84C30", backgroundColor: "#C9A84C08" }}
                >
                  <Icon className="h-4 w-4" style={{ color: "#C9A84C" }} />
                </div>

                <h3
                  className={`font-semibold text-white mb-2 ${
                    isMM ? "font-burmese leading-relaxed text-sm" : "text-sm"
                  }`}
                >
                  {text.title}
                </h3>
                <p className={`text-[#555] text-xs leading-relaxed ${isMM ? "font-burmese" : ""}`}>
                  {text.body}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
