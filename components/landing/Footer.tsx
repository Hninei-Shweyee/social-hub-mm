"use client";

import { useLang } from "@/context/LanguageContext";

const content = {
  en: {
    tagline: "AI marketing tools built for Myanmar business owners.",
    product: "Product",
    company: "Company",
    links: {
      product: ["Features", "Pricing", "How It Works", "FAQ"],
      company: ["About", "Privacy Policy", "Terms of Service"],
    },
    contact: "Get in touch",
    rights: "All rights reserved.",
    social: { facebook: "Facebook", telegram: "Telegram" },
    built: "Built for Myanmar businesses",
  },
  mm: {
    tagline: "မြန်မာစီးပွားရေးရှင်များအတွက် AI marketing tools များ",
    product: "ထုတ်ကုန်",
    company: "ကုမ္ပဏီ",
    links: {
      product: ["အင်္ဂါရပ်များ", "စျေးနှုန်း", "မည်သို့အလုပ်လုပ်သနည်း", "မေးခွန်းများ"],
      company: ["ကျွန်ုပ်တို့အကြောင်း", "ကိုယ်ရေးကိုယ်တာမူဝါဒ", "ဝန်ဆောင်မှုစည်းကမ်း"],
    },
    contact: "ဆက်သွယ်ပါ",
    rights: "မူပိုင်ခွင့်အားလုံး ပိုင်ဆိုင်သည်",
    social: { facebook: "ဖေ့ဘုတ်", telegram: "တယ်လီဂရမ်" },
    built: "မြန်မာစီးပွားရေးများအတွက် တည်ဆောက်သည်",
  },
} as const;

const productHrefs = ["#features", "#pricing", "#how-it-works", "#faq"];
const companyHrefs = ["/about", "/privacy", "/terms"];

export default function Footer() {
  const { lang } = useLang();
  const t = content[lang];
  const isMM = lang === "mm";
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#050505] border-t border-[#141414]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-1 mb-4">
              <span className="text-lg font-bold text-white tracking-tight">Social Hub</span>
              <span className="text-lg font-bold tracking-tight" style={{ color: "#C9A84C" }}>.mm</span>
            </div>
            <p className={`text-sm text-[#555] leading-relaxed max-w-xs mb-6 ${isMM ? "font-burmese" : ""}`}>
              {t.tagline}
            </p>
            <div className="flex gap-5">
              <a href="#" className="text-sm text-[#555] hover:text-white transition-colors">
                {t.social.facebook}
              </a>
              <a href="#" className="text-sm text-[#555] hover:text-white transition-colors">
                {t.social.telegram}
              </a>
            </div>
          </div>

          {/* Product links */}
          <div>
            <h4 className={`text-xs font-semibold text-[#888] uppercase tracking-wider mb-5 ${isMM ? "font-burmese tracking-normal" : ""}`}>
              {t.product}
            </h4>
            <ul className="space-y-3">
              {t.links.product.map((label, i) => (
                <li key={label}>
                  <a
                    href={productHrefs[i]}
                    className={`text-sm text-[#555] hover:text-white transition-colors ${isMM ? "font-burmese leading-relaxed" : ""}`}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Company links */}
          <div>
            <h4 className={`text-xs font-semibold text-[#888] uppercase tracking-wider mb-5 ${isMM ? "font-burmese tracking-normal" : ""}`}>
              {t.company}
            </h4>
            <ul className="space-y-3">
              {t.links.company.map((label, i) => (
                <li key={label}>
                  <a
                    href={companyHrefs[i]}
                    className={`text-sm text-[#555] hover:text-white transition-colors ${isMM ? "font-burmese leading-relaxed" : ""}`}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <p className={`text-xs text-[#444] mb-1.5 ${isMM ? "font-burmese" : ""}`}>{t.contact}</p>
              <a
                href="mailto:hi@socialhub.mm"
                className="text-sm hover:text-white transition-colors"
                style={{ color: "#C9A84C" }}
              >
                hi@socialhub.mm
              </a>
            </div>
          </div>
        </div>

        {/* Gold divider */}
        <div className="mt-12 pt-8 border-t border-[#111111] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[#333]">
            © {year} Social Hub.mm. {t.rights}
          </p>
          <p className={`text-xs text-[#333] ${isMM ? "font-burmese" : ""}`}>
            {t.built}
          </p>
        </div>
      </div>
    </footer>
  );
}
