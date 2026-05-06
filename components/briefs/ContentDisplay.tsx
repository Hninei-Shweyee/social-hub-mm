"use client";

import { useState } from "react";
import { Copy, ChevronDown, ChevronUp, ExternalLink } from "lucide-react";

// All data items come from JSON.parse() so we use any internally
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Item = any;

// ── Helpers ───────────────────────────────────────────────────────────────────

function CopyBtn({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-[#2a2a2a] text-[#555] hover:text-white hover:border-[#444] transition-all"
    >
      <Copy className="h-3 w-3" />
      {copied ? "Copied!" : label}
    </button>
  );
}

function PlatformBadge({ platform }: { platform: string }) {
  const colors: Record<string, string> = {
    Facebook: "#1877f2",
    Instagram: "#c13584",
    TikTok: "#fe2c55",
    "YouTube Shorts": "#ff0000",
    Reels: "#c13584",
  };
  return (
    <span
      className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
      style={{ backgroundColor: colors[platform] ?? "#333" }}
    >
      {platform}
    </span>
  );
}

function GoalBadge({ goal }: { goal: string }) {
  const map: Record<string, { bg: string; text: string }> = {
    awareness: { bg: "#6366f115", text: "#818cf8" },
    engagement: { bg: "#f59e0b15", text: "#f59e0b" },
    sales: { bg: "#10b98115", text: "#34d399" },
    leads: { bg: "#ec489915", text: "#f472b6" },
  };
  const s = map[goal?.toLowerCase()] ?? { bg: "#1a1a1a", text: "#aaa" };
  return (
    <span
      className="text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize"
      style={{ backgroundColor: s.bg, color: s.text }}
    >
      {goal}
    </span>
  );
}

// ── Captions ──────────────────────────────────────────────────────────────────

function CaptionsDisplay({ data }: { data: Item[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {data.map((item: Item, i: number) => (
        <div key={i} className="rounded-xl border border-[#1a1a1a] bg-[#080808] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <PlatformBadge platform={item.platform} />
              <GoalBadge goal={item.goal} />
            </div>
            <span className="text-[10px] text-[#444]">{item.suggested_post_time}</span>
          </div>

          <div className="space-y-2">
            <div>
              <p className="text-[10px] text-[#444] mb-1 uppercase tracking-wider">English</p>
              <p className="text-sm text-[#aaa] leading-relaxed">{item.caption_en}</p>
            </div>
            <div>
              <p className="text-[10px] text-[#444] mb-1 uppercase tracking-wider">မြန်မာ</p>
              <p className="text-sm text-[#aaa] leading-relaxed">{item.caption_mm}</p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#111]">
            <div className="flex flex-wrap gap-1">
              {(item.hashtags as string[])?.slice(0, 4).map((h: string) => (
                <span key={h} className="text-[10px] text-[#C9A84C] bg-[#C9A84C0d] px-1.5 py-0.5 rounded">
                  {h}
                </span>
              ))}
            </div>
            <CopyBtn
              text={`${item.caption_en}\n\n${item.caption_mm}\n\n${(item.hashtags as string[])?.join(" ")}`}
            />
          </div>
          {item.emoji_suggestions && (
            <p className="text-xs text-[#444]">Emojis: {item.emoji_suggestions}</p>
          )}
        </div>
      ))}
    </div>
  );
}

// ── TikTok Scripts ────────────────────────────────────────────────────────────

function TikTokScriptsDisplay({ data }: { data: Item[] }) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="space-y-2">
      {data.map((item: Item, i: number) => (
        <div key={i} className="rounded-xl border border-[#1a1a1a] bg-[#080808] overflow-hidden">
          <button
            onClick={() => setOpen(open === i ? null : i)}
            className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-[#0d0d0d] transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold w-5" style={{ color: "#C9A84C" }}>{i + 1}</span>
              <span className="text-sm font-semibold text-white">{item.title}</span>
              <span className="text-[10px] text-[#444]">{item.duration_seconds}s</span>
            </div>
            {open === i ? <ChevronUp className="h-4 w-4 text-[#444]" /> : <ChevronDown className="h-4 w-4 text-[#444]" />}
          </button>

          {open === i && (
            <div className="px-4 pb-4 space-y-4 border-t border-[#111] pt-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[10px] text-[#444] uppercase tracking-wider mb-1.5">Hook (EN)</p>
                  <p className="text-xs text-[#aaa] leading-relaxed">{item.hook_en}</p>
                </div>
                <div>
                  <p className="text-[10px] text-[#444] uppercase tracking-wider mb-1.5">Hook (မြန်မာ)</p>
                  <p className="text-xs text-[#aaa] leading-relaxed">{item.hook_mm}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[10px] text-[#444] uppercase tracking-wider mb-1.5">Body Script (EN)</p>
                  <p className="text-xs text-[#aaa] leading-relaxed whitespace-pre-line">{item.body_script_en}</p>
                </div>
                <div>
                  <p className="text-[10px] text-[#444] uppercase tracking-wider mb-1.5">Body Script (မြန်မာ)</p>
                  <p className="text-xs text-[#aaa] leading-relaxed whitespace-pre-line">{item.body_script_mm}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[10px] text-[#444] uppercase tracking-wider mb-1">CTA (EN)</p>
                  <p className="text-xs text-[#aaa]">{item.cta_en}</p>
                </div>
                <div>
                  <p className="text-[10px] text-[#444] uppercase tracking-wider mb-1">CTA (မြန်မာ)</p>
                  <p className="text-xs text-[#aaa]">{item.cta_mm}</p>
                </div>
              </div>

              {(item.shot_list as string[])?.length > 0 && (
                <div>
                  <p className="text-[10px] text-[#444] uppercase tracking-wider mb-2">Shot List</p>
                  <ul className="space-y-1.5">
                    {(item.shot_list as string[]).map((shot: string, j: number) => (
                      <li key={j} className="flex gap-2 text-xs text-[#aaa]">
                        <span className="flex-shrink-0 font-bold" style={{ color: "#C9A84C" }}>{j + 1}.</span>
                        {shot}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {(item.on_screen_text as string[])?.length > 0 && (
                <div>
                  <p className="text-[10px] text-[#444] uppercase tracking-wider mb-2">On-Screen Text</p>
                  <div className="flex flex-wrap gap-1.5">
                    {(item.on_screen_text as string[]).map((t: string, j: number) => (
                      <span key={j} className="text-xs bg-[#111] border border-[#2a2a2a] text-[#aaa] px-2.5 py-1 rounded">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {item.trending_audio_suggestion && (
                <p className="text-xs text-[#555]">
                  🎵 Audio: <span className="text-[#aaa]">{item.trending_audio_suggestion}</span>
                </p>
              )}

              <div className="flex justify-end pt-1">
                <CopyBtn
                  text={[item.hook_en, item.body_script_en, item.cta_en].join("\n\n")}
                  label="Copy Script (EN)"
                />
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ── Design Briefs ─────────────────────────────────────────────────────────────

function DesignBriefsDisplay({ data }: { data: Item[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {data.map((item: Item, i: number) => (
        <div key={i} className="rounded-xl border border-[#1a1a1a] bg-[#080808] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span
              className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border"
              style={{ backgroundColor: "#C9A84C15", borderColor: "#C9A84C30", color: "#C9A84C" }}
            >
              {item.post_type}
            </span>
            <a
              href="https://www.canva.com/templates/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-[10px] text-[#555] hover:text-[#C9A84C] transition-colors"
            >
              Open in Canva <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <div>
            <p className="text-sm font-bold text-white">{item.headline_en}</p>
            <p className="text-xs text-[#555] mt-0.5">{item.headline_mm}</p>
          </div>

          {item.subheadline_en && (
            <div>
              <p className="text-xs text-[#777]">{item.subheadline_en}</p>
              {item.subheadline_mm && <p className="text-xs text-[#444] mt-0.5">{item.subheadline_mm}</p>}
            </div>
          )}

          <div className="space-y-1.5 pt-2 border-t border-[#111]">
            {([
              ["Layout", item.layout_description],
              ["Colors", item.color_usage],
              ["Imagery", item.imagery_direction],
              ["CTA", item.cta_placement],
              ["Template", item.canva_template_suggestion],
            ] as [string, string][]).filter(([, v]) => v).map(([label, val]) => (
              <div key={label} className="flex gap-2">
                <span className="text-[10px] text-[#444] flex-shrink-0 w-16 pt-0.5 uppercase">{label}</span>
                <span className="text-xs text-[#777] leading-relaxed">{val}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Brand Strategy ────────────────────────────────────────────────────────────

function BrandStrategyDisplay({ data }: { data: Item }) {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border p-4" style={{ borderColor: "#C9A84C30", backgroundColor: "#C9A84C08" }}>
        <p className="text-[10px] uppercase tracking-wider font-semibold mb-2" style={{ color: "#C9A84C" }}>
          Positioning Statement
        </p>
        <p className="text-sm text-white leading-relaxed font-medium italic">
          &ldquo;{data.positioning_statement}&rdquo;
        </p>
      </div>

      <div className="rounded-xl border border-[#1a1a1a] bg-[#080808] p-4">
        <p className="text-[10px] text-[#444] uppercase tracking-wider font-semibold mb-2">Brand Voice</p>
        <p className="text-sm text-[#aaa] leading-relaxed">{data.brand_voice_description}</p>
      </div>

      {(data.key_messages as string[])?.length > 0 && (
        <div className="rounded-xl border border-[#1a1a1a] bg-[#080808] p-4">
          <p className="text-[10px] text-[#444] uppercase tracking-wider font-semibold mb-3">Key Messages</p>
          <ul className="space-y-2">
            {(data.key_messages as string[]).map((m: string, i: number) => (
              <li key={i} className="flex gap-3 text-sm text-[#aaa]">
                <span className="font-bold flex-shrink-0" style={{ color: "#C9A84C" }}>{i + 1}.</span>
                {m}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {(data.dos as string[])?.length > 0 && (
          <div className="rounded-xl border border-[#1a1a1a] bg-[#080808] p-4">
            <p className="text-[10px] text-green-400 uppercase tracking-wider font-semibold mb-3">Do&apos;s</p>
            <ul className="space-y-2">
              {(data.dos as string[]).map((d: string, i: number) => (
                <li key={i} className="flex gap-2 text-xs text-[#aaa]">
                  <span className="text-green-400 flex-shrink-0">✓</span>{d}
                </li>
              ))}
            </ul>
          </div>
        )}
        {(data.donts as string[])?.length > 0 && (
          <div className="rounded-xl border border-[#1a1a1a] bg-[#080808] p-4">
            <p className="text-[10px] text-red-400 uppercase tracking-wider font-semibold mb-3">Don&apos;ts</p>
            <ul className="space-y-2">
              {(data.donts as string[]).map((d: string, i: number) => (
                <li key={i} className="flex gap-2 text-xs text-[#aaa]">
                  <span className="text-red-400 flex-shrink-0">✗</span>{d}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {(data.target_audience_summary || data.competitive_advantage) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {data.target_audience_summary && (
            <div className="rounded-xl border border-[#1a1a1a] bg-[#080808] p-4">
              <p className="text-[10px] text-[#444] uppercase tracking-wider font-semibold mb-2">Target Audience</p>
              <p className="text-sm text-[#aaa] leading-relaxed">{data.target_audience_summary}</p>
            </div>
          )}
          {data.competitive_advantage && (
            <div className="rounded-xl border border-[#1a1a1a] bg-[#080808] p-4">
              <p className="text-[10px] text-[#444] uppercase tracking-wider font-semibold mb-2">Competitive Advantage</p>
              <p className="text-sm text-[#aaa] leading-relaxed">{data.competitive_advantage}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Campaign Plan ─────────────────────────────────────────────────────────────

function CampaignPlanDisplay({ data }: { data: Item }) {
  const goalColors: Record<string, string> = {
    awareness: "#818cf8",
    engagement: "#f59e0b",
    sales: "#34d399",
    leads: "#f472b6",
  };

  return (
    <div className="space-y-4">
      {data.month_overview && (
        <div className="rounded-xl border border-[#1a1a1a] bg-[#080808] p-4">
          <p className="text-[10px] text-[#444] uppercase tracking-wider font-semibold mb-2">Month Overview</p>
          <p className="text-sm text-[#aaa] leading-relaxed">{data.month_overview}</p>
        </div>
      )}

      {(data.weekly_plan as Item[])?.map((week: Item, wi: number) => (
        <div key={wi} className="rounded-xl border border-[#1a1a1a] bg-[#080808] overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[#111] flex items-center justify-between">
            <p className="text-xs font-semibold text-white">Week {week.week}</p>
            {week.theme && <p className="text-xs text-[#555]">{week.theme}</p>}
          </div>
          <div className="divide-y divide-[#111]">
            {(week.posts as Item[])?.map((post: Item, pi: number) => (
              <div key={pi} className="flex items-start gap-3 px-4 py-3">
                <span className="text-xs text-[#444] w-16 flex-shrink-0 pt-0.5">{post.day}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center flex-wrap gap-1.5 mb-1">
                    <PlatformBadge platform={post.platform} />
                    <span
                      className="text-[10px] font-semibold capitalize"
                      style={{ color: goalColors[post.goal?.toLowerCase()] ?? "#aaa" }}
                    >
                      {post.goal}
                    </span>
                    <span className="text-[10px] text-[#333]">{post.content_type}</span>
                  </div>
                  <p className="text-xs text-[#aaa]">{post.one_line_brief_en}</p>
                  {post.one_line_brief_mm && (
                    <p className="text-xs text-[#555] mt-0.5">{post.one_line_brief_mm}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Campaign Strategy ─────────────────────────────────────────────────────────

function CampaignStrategyDisplay({ data }: { data: Item }) {
  const stages = [
    { key: "tofu", label: "TOFU", sublabel: "Top of Funnel", color: "#818cf8" },
    { key: "mofu", label: "MOFU", sublabel: "Middle of Funnel", color: "#f59e0b" },
    { key: "bofu", label: "BOFU", sublabel: "Bottom of Funnel", color: "#34d399" },
  ];

  return (
    <div className="space-y-4">
      {data.funnel_overview && (
        <div className="rounded-xl border border-[#1a1a1a] bg-[#080808] p-4">
          <p className="text-[10px] text-[#444] uppercase tracking-wider font-semibold mb-2">Funnel Overview</p>
          <p className="text-sm text-[#aaa] leading-relaxed">{data.funnel_overview}</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {stages.map(({ key, label, sublabel, color }) => {
          const stage: Item = data[key];
          if (!stage) return null;
          return (
            <div key={key} className="rounded-xl border border-[#1a1a1a] bg-[#080808] p-4 space-y-3">
              <div>
                <p className="text-sm font-bold" style={{ color }}>{label}</p>
                <p className="text-[10px] text-[#444]">{sublabel}</p>
                <p className="text-[10px] text-[#555] mt-1">
                  Budget: <span style={{ color }}>{stage.budget_percentage}%</span>
                </p>
              </div>
              <p className="text-xs text-[#777] leading-relaxed">{stage.goal}</p>

              {(stage.content_ideas as string[])?.length > 0 && (
                <div>
                  <p className="text-[10px] text-[#444] uppercase tracking-wider font-semibold mb-1.5">Content Ideas</p>
                  <ul className="space-y-1">
                    {(stage.content_ideas as string[]).map((idea: string, j: number) => (
                      <li key={j} className="flex gap-2 text-xs text-[#666]">
                        <span style={{ color }} className="flex-shrink-0">·</span>{idea}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {(stage.kpis as string[])?.length > 0 && (
                <div>
                  <p className="text-[10px] text-[#444] uppercase tracking-wider font-semibold mb-1.5">KPIs</p>
                  <ul className="space-y-1">
                    {(stage.kpis as string[]).map((kpi: string, j: number) => (
                      <li key={j} className="text-xs text-[#555]">{kpi}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-6 rounded-xl border border-[#1a1a1a] bg-[#080808] p-4">
        {data.recommended_ad_budget_usd && (
          <div>
            <p className="text-[10px] text-[#444] uppercase tracking-wider font-semibold">Recommended Budget</p>
            <p className="text-xl font-bold text-white mt-1">
              ${data.recommended_ad_budget_usd}
              <span className="text-xs text-[#555] font-normal">/mo</span>
            </p>
          </div>
        )}
        {data.timeline_weeks && (
          <div>
            <p className="text-[10px] text-[#444] uppercase tracking-wider font-semibold">Timeline</p>
            <p className="text-xl font-bold text-white mt-1">
              {data.timeline_weeks}
              <span className="text-xs text-[#555] font-normal"> weeks</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Video Prompts ─────────────────────────────────────────────────────────────

function VideoPromptsDisplay({
  data,
  onToast,
}: {
  data: Item[];
  onToast: (msg: string, type: "success" | "error") => void;
}) {
  const [openInstructions, setOpenInstructions] = useState<Record<number, boolean>>({});

  return (
    <div className="space-y-3">
      {data.map((item: Item, i: number) => (
        <div key={i} className="rounded-xl border border-[#1a1a1a] bg-[#080808] overflow-hidden">
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <PlatformBadge platform={item.platform} />
                <span className="text-sm font-bold text-white">{item.title}</span>
              </div>
              <span
                className="text-[10px] font-bold px-2.5 py-1 rounded-full border"
                style={{ backgroundColor: "#C9A84C15", borderColor: "#C9A84C30", color: "#C9A84C" }}
              >
                {item.ai_platform_recommendation}
              </span>
            </div>

            {/* Full prompt — most prominent */}
            <div className="rounded-lg bg-[#111] border border-[#2a2a2a] p-3">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[10px] text-[#444] uppercase tracking-wider font-semibold">AI Video Prompt</p>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(item.full_video_prompt);
                    onToast("Prompt copied!", "success");
                  }}
                  className="flex items-center gap-1.5 text-xs px-3 py-1 rounded-lg border font-semibold transition-all hover:bg-[#C9A84C15]"
                  style={{ borderColor: "#C9A84C40", color: "#C9A84C" }}
                >
                  <Copy className="h-3 w-3" />
                  Copy Prompt
                </button>
              </div>
              <p className="text-xs text-[#aaa] leading-relaxed">{item.full_video_prompt}</p>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              {([
                ["Style", item.visual_style],
                ["Mood", item.mood],
                ["Duration", `${item.duration_seconds}s`],
              ] as [string, string][]).map(([label, val]) => (
                <div key={label} className="rounded-lg bg-[#111] border border-[#1a1a1a] px-2 py-2">
                  <p className="text-[10px] text-[#444] mb-0.5">{label}</p>
                  <p className="text-xs text-[#aaa] font-medium">{val}</p>
                </div>
              ))}
            </div>

            {(item.scene_breakdown as string[])?.length > 0 && (
              <div>
                <p className="text-[10px] text-[#444] uppercase tracking-wider font-semibold mb-2">Scene Breakdown</p>
                <ul className="space-y-1.5">
                  {(item.scene_breakdown as string[]).map((scene: string, j: number) => (
                    <li key={j} className="flex gap-2 text-xs text-[#aaa]">
                      <span className="font-bold flex-shrink-0" style={{ color: "#C9A84C" }}>{j + 1}.</span>
                      {scene}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {(item.voiceover_script_en || item.voiceover_script_mm) && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[10px] text-[#444] uppercase tracking-wider font-semibold mb-1.5">Voiceover (EN)</p>
                  <p className="text-xs text-[#aaa] leading-relaxed italic">{item.voiceover_script_en}</p>
                </div>
                <div>
                  <p className="text-[10px] text-[#444] uppercase tracking-wider font-semibold mb-1.5">Voiceover (မြန်မာ)</p>
                  <p className="text-xs text-[#aaa] leading-relaxed">{item.voiceover_script_mm}</p>
                </div>
              </div>
            )}

            {item.music_mood && (
              <p className="text-xs text-[#555]">
                🎵 Music mood: <span className="text-[#aaa]">{item.music_mood}</span>
              </p>
            )}
          </div>

          {/* Collapsible usage instructions */}
          {item.usage_instructions && (
            <div className="border-t border-[#111]">
              <button
                onClick={() => setOpenInstructions((prev) => ({ ...prev, [i]: !prev[i] }))}
                className="w-full flex items-center justify-between px-4 py-2.5 text-xs text-[#555] hover:text-[#aaa] transition-colors"
              >
                How to use in {item.ai_platform_recommendation}
                {openInstructions[i] ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              </button>
              {openInstructions[i] && (
                <div className="px-4 pb-4">
                  <p className="text-xs text-[#777] leading-relaxed whitespace-pre-line">
                    {item.usage_instructions}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────

export default function ContentDisplay({
  contentType,
  data,
  onToast,
}: {
  contentType: string;
  data: unknown;
  onToast: (msg: string, type: "success" | "error") => void;
}) {
  if (!data) return null;

  // Raw text fallback
  if (
    typeof data === "object" &&
    data !== null &&
    "raw" in data &&
    typeof (data as { raw: unknown }).raw === "string"
  ) {
    return (
      <pre className="text-xs text-[#aaa] whitespace-pre-wrap leading-relaxed font-mono bg-[#080808] rounded-lg p-4 overflow-x-auto max-h-96">
        {(data as { raw: string }).raw}
      </pre>
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const d = data as any;

  switch (contentType) {
    case "captions":
      return <CaptionsDisplay data={Array.isArray(d) ? d : []} />;
    case "tiktok_scripts":
      return <TikTokScriptsDisplay data={Array.isArray(d) ? d : []} />;
    case "design_briefs":
      return <DesignBriefsDisplay data={Array.isArray(d) ? d : []} />;
    case "brand_strategy":
      return <BrandStrategyDisplay data={d} />;
    case "campaign_plan":
      return <CampaignPlanDisplay data={d} />;
    case "campaign_strategy":
      return <CampaignStrategyDisplay data={d} />;
    case "video_prompts":
      return <VideoPromptsDisplay data={Array.isArray(d) ? d : []} onToast={onToast} />;
    default:
      return (
        <pre className="text-xs text-[#aaa] whitespace-pre-wrap leading-relaxed font-mono bg-[#080808] rounded-lg p-4">
          {JSON.stringify(d, null, 2)}
        </pre>
      );
  }
}
