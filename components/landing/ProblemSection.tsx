"use client";

import { DollarSign, Clock, AlertTriangle } from "lucide-react";
import { useLang } from "@/context/LanguageContext";

const content = {
  en: {
    eyebrow: "The Problem",
    headline: "Why Myanmar businesses lose to competitors",
    problems: [
      {
        icon: DollarSign,
        num: "01",
        title: "Agency fees drain your budget",
        body: "Myanmar agencies charge $300–$1,500/month with no guarantee on results. That's money that could go back into your business.",
      },
      {
        icon: Clock,
        num: "02",
        title: "Slow turnaround kills momentum",
        body: "Wait weeks for a single post. Your competitors are moving faster while you're stuck waiting for revisions.",
      },
      {
        icon: AlertTriangle,
        num: "03",
        title: "Inconsistent quality wastes time",
        body: "Endless revisions, miscommunication, and no brand consistency. Every campaign feels like starting from scratch.",
      },
    ],
  },
  mm: {
    eyebrow: "ပြဿနာ",
    headline: "မြန်မာစီးပွားရေးရှင်များ ပြိုင်ဖက်များကို ဘာကြောင့် ရှုံးနေသနည်း",
    problems: [
      {
        icon: DollarSign,
        num: "၀၁",
        title: "အေဂျင်စီကြေးငွေများသည် သင့်ဘတ်ဂျက်ကို ဆုံးရှုံးစေသည်",
        body: "မြန်မာအေဂျင်စီများသည် ရလဒ်အာမခံမရှိဘဲ တစ်လ $300–$1,500 ကောက်ခံသည်။ ထိုငွေကို သင့်စီးပွားရေးတွင် ပြန်အသုံးချနိုင်သည်။",
      },
      {
        icon: Clock,
        num: "၀၂",
        title: "နှေးကွေးသော လုပ်ဆောင်မှုသည် မြန်ဆန်မှုကို ဖျက်ဆီးသည်",
        body: "ပို့စ်တစ်ခုအတွက် အပတ်ပေါင်းများစွာ စောင့်ဆိုင်းနေရသည်။ ပြင်ဆင်မှုများကို စောင့်ဆိုင်းနေစဉ် ပြိုင်ဖက်များသည် ရှေ့ဆက်နေကြသည်။",
      },
      {
        icon: AlertTriangle,
        num: "၀၃",
        title: "ညီမျှမသောအရည်အသွေးသည် အချိန်ကုန်ဆုံးစေသည်",
        body: "အဆုံးမရှိသောပြင်ဆင်မှုများ၊ ဆက်သွယ်ရေးချို့ယွင်းမှုများနှင့် ဘရန်ဒ်ညီညွတ်မှုမရှိ။ campaign တိုင်းသည် အသစ်ပြန်စသကဲ့သို့ ဖြစ်နေသည်။",
      },
    ],
  },
} as const;

export default function ProblemSection() {
  const { lang } = useLang();
  const t = content[lang];
  const isMM = lang === "mm";

  return (
    <section className="py-24 px-4 bg-[#0d0d0d]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-16">
          <span
            className={`text-xs font-semibold uppercase tracking-[0.2em] ${isMM ? "font-burmese tracking-normal" : ""}`}
            style={{ color: "#C9A84C" }}
          >
            {t.eyebrow}
          </span>
          <h2
            className={`mt-4 text-4xl md:text-5xl font-bold text-white max-w-2xl leading-tight ${
              isMM ? "font-burmese leading-relaxed text-3xl md:text-4xl" : ""
            }`}
          >
            {t.headline}
          </h2>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {t.problems.map((problem) => {
            const Icon = problem.icon;
            return (
              <div
                key={problem.num}
                className="group relative rounded-xl bg-[#111111] border border-[#1e1e1e] p-8 hover:border-[#C9A84C]/30 transition-all duration-300"
              >
                {/* Large decorative number */}
                <div
                  className="absolute top-6 right-8 text-7xl font-black select-none pointer-events-none"
                  style={{ color: "#161616" }}
                >
                  {problem.num}
                </div>

                <div
                  className="inline-flex p-3 rounded-lg mb-6 border"
                  style={{ borderColor: "#C9A84C30", backgroundColor: "#C9A84C0d" }}
                >
                  <Icon className="h-5 w-5" style={{ color: "#C9A84C" }} />
                </div>

                <h3
                  className={`text-lg font-semibold text-white mb-3 ${
                    isMM ? "font-burmese leading-relaxed text-base" : ""
                  }`}
                >
                  {problem.title}
                </h3>
                <p className={`text-[#666] leading-relaxed text-sm ${isMM ? "font-burmese" : ""}`}>
                  {problem.body}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
