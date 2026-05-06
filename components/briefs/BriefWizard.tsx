"use client";

import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ChevronLeft, ChevronRight, X, Upload, Check, Loader2, AlertCircle } from "lucide-react";

// ── Types ──────────────────────────────────────────────────────────────────

interface BuyerPersona {
  age_min: number;
  age_max: number;
  gender: string;
  locations: string[];
  occupation: string;
  income: string;
  content_language: string;
}

interface BriefData {
  business_name: string;
  industry: string;
  objective: string[];
  product_type: string;
  product_features: string;
  product_benefits: string;
  why_buy: string;
  usp: string;
  competitors: string[];
  buyer_persona: BuyerPersona;
  customer_pain_points: string;
  brand_story: string;
  brand_tone: string;
  primary_color: string;
  secondary_color: string;
  logo_url: string;
  product_photos: string[];
  cta: string;
}

interface BriefWizardProps {
  userId: string;
  initialBriefId?: string;
  initialData?: Partial<BriefData>;
}

// ── Constants ───────────────────────────────────────────────────────────────

const INDUSTRIES = [
  "Food & Beverage",
  "Fashion & Apparel",
  "Beauty & Skincare",
  "Health & Wellness",
  "Technology & Electronics",
  "Education & Training",
  "Real Estate",
  "Retail & E-commerce",
  "Other",
];

const OBJECTIVES = [
  "Increase brand awareness",
  "Drive product sales",
  "Grow social media following",
  "Generate leads",
  "Promote an event",
  "Launch a new product",
];

const LOCATIONS = ["Yangon", "Mandalay", "Naypyidaw", "Other Cities", "Nationwide"];

const INCOME_LEVELS = ["Low", "Middle", "Upper Middle", "High"];

const BRAND_TONES = [
  { value: "professional", label: "Professional", desc: "Formal, credible, and authoritative" },
  { value: "friendly", label: "Friendly", desc: "Warm, approachable, and conversational" },
  { value: "bold", label: "Bold", desc: "Confident, edgy, and attention-grabbing" },
  { value: "luxury", label: "Luxury", desc: "Premium, sophisticated, and exclusive" },
  { value: "playful", label: "Playful", desc: "Fun, energetic, and youthful" },
];

const CONTENT_LANGUAGES = [
  { value: "english", label: "English Only" },
  { value: "burmese", label: "Burmese Only" },
  { value: "both", label: "Both" },
];

const STEPS = [
  "Business Basics",
  "Product / Service",
  "Why You Win",
  "Your Customer",
  "Your Brand",
  "Assets",
  "Review & CTA",
];

const DEFAULT_PERSONA: BuyerPersona = {
  age_min: 25,
  age_max: 45,
  gender: "All",
  locations: [],
  occupation: "",
  income: "Middle",
  content_language: "both",
};

const DEFAULT_DATA: BriefData = {
  business_name: "",
  industry: "",
  objective: [],
  product_type: "",
  product_features: "",
  product_benefits: "",
  why_buy: "",
  usp: "",
  competitors: [],
  buyer_persona: DEFAULT_PERSONA,
  customer_pain_points: "",
  brand_story: "",
  brand_tone: "",
  primary_color: "#C9A84C",
  secondary_color: "#080808",
  logo_url: "",
  product_photos: [],
  cta: "",
};

// ── Shared input styles ─────────────────────────────────────────────────────

const inputCls =
  "w-full bg-[#111] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-sm text-white placeholder-[#444] focus:outline-none focus:border-[#C9A84C] transition-colors";
const labelCls = "block text-xs text-[#666] uppercase tracking-wider mb-1.5";
const textareaCls = `${inputCls} resize-none`;

// ── Sub-components ──────────────────────────────────────────────────────────

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div className="space-y-1">
      <label className={labelCls}>{label}</label>
      {children}
      {hint && <p className="text-xs text-[#444] mt-1">{hint}</p>}
    </div>
  );
}

function TagInput({
  tags,
  onChange,
  max = 5,
  placeholder,
}: {
  tags: string[];
  onChange: (tags: string[]) => void;
  max?: number;
  placeholder?: string;
}) {
  const [input, setInput] = useState("");

  function addTag() {
    const val = input.trim();
    if (!val || tags.includes(val) || tags.length >= max) return;
    onChange([...tags, val]);
    setInput("");
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-2 min-h-[32px]">
        {tags.map((t) => (
          <span
            key={t}
            className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border border-[#C9A84C40] text-[#C9A84C] bg-[#C9A84C10]"
          >
            {t}
            <button
              type="button"
              onClick={() => onChange(tags.filter((x) => x !== t))}
              className="hover:text-white transition-colors ml-0.5"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
      {tags.length < max && (
        <div className="flex gap-2">
          <input
            className={`${inputCls} flex-1`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") { e.preventDefault(); addTag(); }
            }}
            placeholder={placeholder ?? `Type and press Enter (max ${max})`}
          />
          <button
            type="button"
            onClick={addTag}
            className="px-3 py-2 rounded-lg text-xs font-semibold bg-[#1a1a1a] border border-[#2a2a2a] text-[#aaa] hover:text-white hover:border-[#444] transition-colors"
          >
            Add
          </button>
        </div>
      )}
      {tags.length >= max && (
        <p className="text-xs text-[#555] mt-1">Maximum {max} competitors reached</p>
      )}
    </div>
  );
}

function CheckboxGroup({
  options,
  values,
  onChange,
}: {
  options: string[];
  values: string[];
  onChange: (vals: string[]) => void;
}) {
  function toggle(opt: string) {
    onChange(values.includes(opt) ? values.filter((v) => v !== opt) : [...values, opt]);
  }
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
      {options.map((opt) => {
        const checked = values.includes(opt);
        return (
          <button
            key={opt}
            type="button"
            onClick={() => toggle(opt)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border text-sm text-left transition-all ${
              checked
                ? "border-[#C9A84C60] bg-[#C9A84C10] text-white"
                : "border-[#1e1e1e] bg-[#111] text-[#666] hover:border-[#333] hover:text-[#aaa]"
            }`}
          >
            <span
              className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 border transition-colors ${
                checked ? "bg-[#C9A84C] border-[#C9A84C]" : "border-[#333]"
              }`}
            >
              {checked && <Check className="h-2.5 w-2.5 text-[#080808]" />}
            </span>
            {opt}
          </button>
        );
      })}
    </div>
  );
}

function RadioCards({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string; desc: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {options.map((opt) => {
        const selected = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`flex flex-col items-start gap-1 px-4 py-3 rounded-xl border text-left transition-all ${
              selected
                ? "border-[#C9A84C] bg-[#C9A84C08] text-white"
                : "border-[#1e1e1e] bg-[#111] text-[#666] hover:border-[#2a2a2a] hover:text-[#aaa]"
            }`}
          >
            <span className="text-sm font-semibold">{opt.label}</span>
            <span className="text-xs leading-relaxed">{opt.desc}</span>
          </button>
        );
      })}
    </div>
  );
}

function MultiSelect({
  options,
  values,
  onChange,
}: {
  options: string[];
  values: string[];
  onChange: (vals: string[]) => void;
}) {
  function toggle(opt: string) {
    onChange(values.includes(opt) ? values.filter((v) => v !== opt) : [...values, opt]);
  }
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const selected = values.includes(opt);
        return (
          <button
            key={opt}
            type="button"
            onClick={() => toggle(opt)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
              selected
                ? "border-[#C9A84C] bg-[#C9A84C15] text-[#C9A84C]"
                : "border-[#2a2a2a] bg-[#111] text-[#555] hover:border-[#333] hover:text-[#888]"
            }`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}

function AgeRangeSlider({
  min,
  max,
  onChange,
}: {
  min: number;
  max: number;
  onChange: (min: number, max: number) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-[#aaa]">Age range</span>
        <span className="text-sm font-semibold text-[#C9A84C]">
          {min} – {max === 65 ? "65+" : max}
        </span>
      </div>
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <span className="text-xs text-[#555] w-6">Min</span>
          <input
            type="range"
            min={18}
            max={64}
            value={min}
            onChange={(e) => {
              const v = parseInt(e.target.value);
              onChange(v, Math.max(v + 1, max));
            }}
            className="flex-1 accent-[#C9A84C]"
          />
          <span className="text-xs text-[#aaa] w-6 text-right">{min}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-[#555] w-6">Max</span>
          <input
            type="range"
            min={19}
            max={65}
            value={max}
            onChange={(e) => {
              const v = parseInt(e.target.value);
              onChange(Math.min(min, v - 1), v);
            }}
            className="flex-1 accent-[#C9A84C]"
          />
          <span className="text-xs text-[#aaa] w-6 text-right">{max === 65 ? "65+" : max}</span>
        </div>
      </div>
    </div>
  );
}

function ColorPickerField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <label className={labelCls}>{label}</label>
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-lg border border-[#2a2a2a] flex-shrink-0 cursor-pointer relative overflow-hidden"
          style={{ backgroundColor: value }}
        >
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
          />
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputCls} font-mono uppercase text-sm`}
          maxLength={7}
          placeholder="#000000"
        />
      </div>
    </div>
  );
}

// ── Main Component ──────────────────────────────────────────────────────────

export default function BriefWizard({ userId, initialBriefId, initialData }: BriefWizardProps) {
  const router = useRouter();
  const supabase = createClient();

  const [step, setStep] = useState(0);
  const [briefId, setBriefId] = useState<string | null>(initialBriefId ?? null);
  const [data, setData] = useState<BriefData>({ ...DEFAULT_DATA, ...initialData });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [logoUploading, setLogoUploading] = useState(false);
  const [photosUploading, setPhotosUploading] = useState(false);
  const [competitorInput, setCompetitorInput] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const photosInputRef = useRef<HTMLInputElement>(null);

  function update(patch: Partial<BriefData>) {
    setData((prev) => ({ ...prev, ...patch }));
  }

  function updatePersona(patch: Partial<BuyerPersona>) {
    setData((prev) => ({ ...prev, buyer_persona: { ...prev.buyer_persona, ...patch } }));
  }

  // ── Save to Supabase ────────────────────────────────────────────────────

  async function save(currentData: BriefData): Promise<string | null> {
    setSaving(true);
    setSaveError(null);

    const payload = {
      user_id: userId,
      business_name: currentData.business_name || null,
      industry: currentData.industry || null,
      objective: currentData.objective.join(", ") || null,
      product_type: currentData.product_type || null,
      product_features: currentData.product_features || null,
      product_benefits: currentData.product_benefits || null,
      why_buy: currentData.why_buy || null,
      usp: currentData.usp || null,
      competitors: currentData.competitors.length ? currentData.competitors : null,
      buyer_persona: currentData.buyer_persona,
      customer_pain_points: currentData.customer_pain_points || null,
      brand_story: currentData.brand_story || null,
      brand_tone: currentData.brand_tone || null,
      primary_color: currentData.primary_color || null,
      secondary_color: currentData.secondary_color || null,
      logo_url: currentData.logo_url || null,
      product_photos: currentData.product_photos.length ? currentData.product_photos : null,
      cta: currentData.cta || null,
    };

    try {
      if (!briefId) {
        const { data: row, error } = await supabase
          .from("briefs")
          .insert(payload)
          .select("id")
          .single();
        if (error) throw error;
        const newId = (row as { id: string }).id;
        setBriefId(newId);
        setSaving(false);
        return newId;
      } else {
        const { error } = await supabase.from("briefs").update(payload).eq("id", briefId);
        if (error) throw error;
        setSaving(false);
        return briefId;
      }
    } catch (e: unknown) {
      const msg =
        e instanceof Error
          ? e.message
          : typeof e === "object" && e !== null && "message" in e
          ? String((e as { message: unknown }).message)
          : "Failed to save. Check your Supabase tables exist.";
      setSaveError(msg);
      setSaving(false);
      return null;
    }
  }

  // ── Navigation ─────────────────────────────────────────────────────────

  async function handleNext() {
    if (step === 0 && !data.business_name.trim()) {
      setSaveError("Business name is required.");
      return;
    }
    if (step === 0 && !data.industry) {
      setSaveError("Please select an industry.");
      return;
    }
    if (step === 0 && data.objective.length === 0) {
      setSaveError("Please select at least one objective.");
      return;
    }
    setSaveError(null);

    const id = await save(data);
    if (!id) return;

    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleBack() {
    setSaveError(null);
    if (step > 0) {
      setStep((s) => s - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  async function handleFinish() {
    const id = await save(data);
    if (!id) return;
    router.push(`/dashboard/briefs/${id}`);
  }

  // ── File Uploads ────────────────────────────────────────────────────────

  async function uploadLogo(file: File) {
    if (file.size > 5 * 1024 * 1024) {
      setSaveError("Logo must be under 5 MB.");
      return;
    }
    setLogoUploading(true);
    const path = `${userId}/logo/${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from("brand-assets").upload(path, file, { upsert: true });
    if (error) {
      setSaveError(error.message);
    } else {
      const { data: urlData } = supabase.storage.from("brand-assets").getPublicUrl(path);
      update({ logo_url: urlData.publicUrl });
    }
    setLogoUploading(false);
  }

  async function uploadPhotos(files: FileList) {
    setPhotosUploading(true);
    const urls: string[] = [];
    for (const file of Array.from(files).slice(0, 10 - data.product_photos.length)) {
      const path = `${userId}/photos/${Date.now()}-${file.name}`;
      const { error } = await supabase.storage.from("brand-assets").upload(path, file, { upsert: true });
      if (!error) {
        const { data: urlData } = supabase.storage.from("brand-assets").getPublicUrl(path);
        urls.push(urlData.publicUrl);
      }
    }
    if (urls.length) update({ product_photos: [...data.product_photos, ...urls] });
    setPhotosUploading(false);
  }

  function removePhoto(url: string) {
    update({ product_photos: data.product_photos.filter((p) => p !== url) });
  }

  // ── Step renders ────────────────────────────────────────────────────────

  function renderStep() {
    switch (step) {
      case 0:
        return (
          <div className="space-y-5 animate-in fade-in duration-200">
            <Field label="Business Name *">
              <input
                className={inputCls}
                value={data.business_name}
                onChange={(e) => update({ business_name: e.target.value })}
                placeholder="e.g. Mama's Kitchen"
              />
            </Field>

            <Field label="Industry *">
              <select
                className={`${inputCls} cursor-pointer`}
                value={data.industry}
                onChange={(e) => update({ industry: e.target.value })}
              >
                <option value="" disabled>Select your industry</option>
                {INDUSTRIES.map((i) => (
                  <option key={i} value={i}>{i}</option>
                ))}
              </select>
            </Field>

            <Field label="Primary Objective * (select all that apply)">
              <CheckboxGroup
                options={OBJECTIVES}
                values={data.objective}
                onChange={(vals) => update({ objective: vals })}
              />
            </Field>
          </div>
        );

      case 1:
        return (
          <div className="space-y-5 animate-in fade-in duration-200">
            <Field label="Product / Service Type">
              <input
                className={inputCls}
                value={data.product_type}
                onChange={(e) => update({ product_type: e.target.value })}
                placeholder="e.g. Handmade skincare products"
              />
            </Field>

            <Field
              label="Product Features"
              hint="What does your product do? List key features."
            >
              <textarea
                className={textareaCls}
                rows={4}
                value={data.product_features}
                onChange={(e) => update({ product_features: e.target.value })}
                placeholder="e.g. Natural ingredients, no chemicals, handmade in small batches"
              />
            </Field>

            <Field
              label="Product Benefits"
              hint="How does it improve your customer's life?"
            >
              <textarea
                className={textareaCls}
                rows={4}
                value={data.product_benefits}
                onChange={(e) => update({ product_benefits: e.target.value })}
                placeholder="e.g. Clearer skin in 2 weeks, no side effects, suitable for sensitive skin"
              />
            </Field>
          </div>
        );

      case 2:
        return (
          <div className="space-y-5 animate-in fade-in duration-200">
            <Field
              label="Why Should Customers Buy From You?"
              hint="Think about what makes you different from local competitors."
            >
              <textarea
                className={textareaCls}
                rows={4}
                value={data.why_buy}
                onChange={(e) => update({ why_buy: e.target.value })}
                placeholder="e.g. We source ingredients directly from Shan State farmers and test every batch"
              />
            </Field>

            <Field label="Unique Selling Point (USP)">
              <textarea
                className={textareaCls}
                rows={3}
                value={data.usp}
                onChange={(e) => update({ usp: e.target.value })}
                placeholder="e.g. The only skincare brand in Myanmar using certified organic rosehip oil"
              />
            </Field>

            <Field label="Competitors" hint="Add up to 5 competitors (press Enter or click Add)">
              <TagInput
                tags={data.competitors}
                onChange={(vals) => update({ competitors: vals })}
                max={5}
                placeholder="e.g. Brand X, Brand Y"
              />
            </Field>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="rounded-xl border border-[#1e1e1e] bg-[#111] p-4 space-y-5">
              <p className="text-xs text-[#666] uppercase tracking-wider font-semibold">Buyer Persona</p>

              <AgeRangeSlider
                min={data.buyer_persona.age_min}
                max={data.buyer_persona.age_max}
                onChange={(mn, mx) => updatePersona({ age_min: mn, age_max: mx })}
              />

              <Field label="Gender">
                <div className="flex flex-wrap gap-2">
                  {["All", "Mostly Male", "Mostly Female", "Mixed"].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => updatePersona({ gender: g })}
                      className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                        data.buyer_persona.gender === g
                          ? "border-[#C9A84C] bg-[#C9A84C15] text-[#C9A84C]"
                          : "border-[#2a2a2a] text-[#555] hover:border-[#333] hover:text-[#888]"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </Field>

              <Field label="Locations">
                <MultiSelect
                  options={LOCATIONS}
                  values={data.buyer_persona.locations}
                  onChange={(vals) => updatePersona({ locations: vals })}
                />
              </Field>

              <Field label="Occupation">
                <input
                  className={inputCls}
                  value={data.buyer_persona.occupation}
                  onChange={(e) => updatePersona({ occupation: e.target.value })}
                  placeholder="e.g. Small business owners, students, working mothers"
                />
              </Field>

              <Field label="Income Level">
                <div className="flex flex-wrap gap-2">
                  {INCOME_LEVELS.map((inc) => (
                    <button
                      key={inc}
                      type="button"
                      onClick={() => updatePersona({ income: inc })}
                      className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                        data.buyer_persona.income === inc
                          ? "border-[#C9A84C] bg-[#C9A84C15] text-[#C9A84C]"
                          : "border-[#2a2a2a] text-[#555] hover:border-[#333] hover:text-[#888]"
                      }`}
                    >
                      {inc}
                    </button>
                  ))}
                </div>
              </Field>
            </div>

            <Field
              label="Customer Pain Points"
              hint="What problems do your customers have that your product solves?"
            >
              <textarea
                className={textareaCls}
                rows={4}
                value={data.customer_pain_points}
                onChange={(e) => update({ customer_pain_points: e.target.value })}
                placeholder="e.g. Spending too much on imported skincare, not finding products that work for Myanmar climate"
              />
            </Field>
          </div>
        );

      case 4:
        return (
          <div className="space-y-5 animate-in fade-in duration-200">
            <Field label="Brand Story" hint="Tell us how your brand started and what drives you.">
              <textarea
                className={textareaCls}
                rows={5}
                value={data.brand_story}
                onChange={(e) => update({ brand_story: e.target.value })}
                placeholder="e.g. I started this brand after struggling to find skincare that worked for my sensitive skin..."
              />
            </Field>

            <Field label="Brand Tone">
              <RadioCards
                options={BRAND_TONES}
                value={data.brand_tone}
                onChange={(v) => update({ brand_tone: v })}
              />
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <ColorPickerField
                label="Primary Brand Color"
                value={data.primary_color}
                onChange={(v) => update({ primary_color: v })}
              />
              <ColorPickerField
                label="Secondary Color"
                value={data.secondary_color}
                onChange={(v) => update({ secondary_color: v })}
              />
            </div>

            <Field label="Content Language Preference">
              <div className="flex gap-2">
                {CONTENT_LANGUAGES.map((cl) => (
                  <button
                    key={cl.value}
                    type="button"
                    onClick={() => updatePersona({ content_language: cl.value })}
                    className={`flex-1 text-xs px-3 py-2 rounded-lg border transition-all ${
                      data.buyer_persona.content_language === cl.value
                        ? "border-[#C9A84C] bg-[#C9A84C15] text-[#C9A84C]"
                        : "border-[#2a2a2a] text-[#555] hover:border-[#333] hover:text-[#888]"
                    }`}
                  >
                    {cl.label}
                  </button>
                ))}
              </div>
            </Field>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Logo */}
            <div>
              <label className={labelCls}>Brand Logo</label>
              <p className="text-xs text-[#444] mb-3">PNG, SVG, or JPG — max 5 MB</p>
              {data.logo_url ? (
                <div className="flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={data.logo_url}
                    alt="Logo"
                    className="w-20 h-20 object-contain rounded-lg border border-[#2a2a2a] bg-[#0f0f0f]"
                  />
                  <button
                    type="button"
                    onClick={() => update({ logo_url: "" })}
                    className="text-xs text-[#555] hover:text-[#aaa] transition-colors"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={logoUploading}
                  className="w-full border border-dashed border-[#2a2a2a] rounded-xl py-8 flex flex-col items-center gap-3 text-[#555] hover:border-[#C9A84C40] hover:text-[#aaa] transition-all"
                >
                  {logoUploading ? (
                    <Loader2 className="h-6 w-6 animate-spin" />
                  ) : (
                    <Upload className="h-6 w-6" />
                  )}
                  <span className="text-sm">{logoUploading ? "Uploading..." : "Click to upload logo"}</span>
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/svg+xml,image/jpeg"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && uploadLogo(e.target.files[0])}
              />
            </div>

            {/* Product Photos */}
            <div>
              <label className={labelCls}>Product Photos</label>
              <p className="text-xs text-[#444] mb-3">Up to 10 photos — any image format</p>

              {data.product_photos.length > 0 && (
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 mb-3">
                  {data.product_photos.map((url) => (
                    <div key={url} className="relative group aspect-square rounded-lg overflow-hidden border border-[#2a2a2a]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removePhoto(url)}
                        className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                      >
                        <X className="h-4 w-4 text-white" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {data.product_photos.length < 10 && (
                <button
                  type="button"
                  onClick={() => photosInputRef.current?.click()}
                  disabled={photosUploading}
                  className="w-full border border-dashed border-[#2a2a2a] rounded-xl py-6 flex flex-col items-center gap-2 text-[#555] hover:border-[#C9A84C40] hover:text-[#aaa] transition-all"
                >
                  {photosUploading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Upload className="h-5 w-5" />
                  )}
                  <span className="text-xs">
                    {photosUploading ? "Uploading..." : `Add photos (${data.product_photos.length}/10)`}
                  </span>
                </button>
              )}
              <input
                ref={photosInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => e.target.files && uploadPhotos(e.target.files)}
              />
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-6 animate-in fade-in duration-200">
            <Field
              label="Call to Action (CTA)"
              hint="What do you want customers to do after seeing your content?"
            >
              <input
                className={inputCls}
                value={data.cta}
                onChange={(e) => update({ cta: e.target.value })}
                placeholder="e.g. DM us to order | Visit our Shopee store | Call 09xxxxxxx"
              />
            </Field>

            {/* Summary */}
            <div className="rounded-xl border border-[#1e1e1e] bg-[#0f0f0f] divide-y divide-[#141414]">
              <div className="px-4 py-3">
                <p className="text-xs text-[#555] uppercase tracking-wider font-semibold">Brief Summary</p>
              </div>
              {[
                ["Business", data.business_name || "—"],
                ["Industry", data.industry || "—"],
                ["Objectives", data.objective.length ? data.objective.join(", ") : "—"],
                ["Product", data.product_type || "—"],
                ["USP", data.usp || "—"],
                ["Competitors", data.competitors.length ? data.competitors.join(", ") : "—"],
                ["Target Age", `${data.buyer_persona.age_min}–${data.buyer_persona.age_max === 65 ? "65+" : data.buyer_persona.age_max}`],
                ["Gender", data.buyer_persona.gender || "—"],
                ["Locations", data.buyer_persona.locations.length ? data.buyer_persona.locations.join(", ") : "—"],
                ["Income", data.buyer_persona.income || "—"],
                ["Brand Tone", data.brand_tone || "—"],
                ["Content Language", data.buyer_persona.content_language || "—"],
                ["Logo", data.logo_url ? "Uploaded ✓" : "Not uploaded"],
                ["Product Photos", data.product_photos.length ? `${data.product_photos.length} photo(s)` : "None"],
                ["CTA", data.cta || "—"],
              ].map(([label, value]) => (
                <div key={label} className="flex items-start justify-between px-4 py-2.5 gap-4">
                  <span className="text-xs text-[#555] flex-shrink-0 pt-0.5">{label}</span>
                  <span className="text-xs text-[#aaa] text-right leading-relaxed">{value}</span>
                </div>
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  }

  // ── Render ──────────────────────────────────────────────────────────────

  const progress = ((step) / (STEPS.length - 1)) * 100;
  const isLast = step === STEPS.length - 1;

  return (
    <div className="min-h-screen bg-[#080808] p-4 sm:p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-1">
            <h1 className="text-base font-bold text-white">{STEPS[step]}</h1>
            <span className="text-xs text-[#555]">Step {step + 1} of {STEPS.length}</span>
          </div>
          <p className="text-xs text-[#444] mb-4">
            {["Tell us about your business.", "Describe what you sell.", "What makes you the best choice?", "Who are your customers?", "Define your brand identity.", "Upload your visual assets.", "Set a CTA and review your brief."][step]}
          </p>

          {/* Progress bar */}
          <div className="h-0.5 bg-[#1a1a1a] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#C9A84C] rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Step dots */}
          <div className="flex items-center justify-between mt-3">
            {STEPS.map((s, i) => (
              <div
                key={s}
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold border transition-all ${
                  i < step
                    ? "bg-[#C9A84C] border-[#C9A84C] text-[#080808]"
                    : i === step
                    ? "border-[#C9A84C] text-[#C9A84C] bg-transparent"
                    : "border-[#2a2a2a] text-[#333] bg-transparent"
                }`}
              >
                {i < step ? <Check className="h-3 w-3" /> : i + 1}
              </div>
            ))}
          </div>
        </div>

        {/* Form card */}
        <div className="rounded-2xl border border-[#1e1e1e] bg-[#0f0f0f] p-5 sm:p-6">
          {renderStep()}
        </div>

        {/* Error */}
        {saveError && (
          <div className="mt-4 flex items-center gap-2 text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-4 py-3">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            {saveError}
          </div>
        )}

        {/* Nav buttons */}
        <div className="mt-5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleBack}
            disabled={step === 0 || saving}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold border border-[#2a2a2a] text-[#666] hover:text-white hover:border-[#444] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </button>

          {isLast ? (
            <button
              type="button"
              onClick={handleFinish}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold text-[#080808] transition-opacity hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: "#C9A84C" }}
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              {saving ? "Saving…" : "Save & View Brief"}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold text-[#080808] transition-opacity hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: "#C9A84C" }}
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {saving ? "Saving…" : "Next"}
              {!saving && <ChevronRight className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
