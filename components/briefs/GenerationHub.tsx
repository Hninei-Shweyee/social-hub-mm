"use client";

import { useState } from "react";
import {
  MessageSquare, Video, Palette, BookOpen, Calendar, Target, Clapperboard,
  Sparkles, RefreshCw, Copy, Download, Loader2, CheckCircle, AlertCircle,
  ChevronDown, ChevronUp, Lock,
} from "lucide-react";
import Link from "next/link";
import ContentDisplay from "./ContentDisplay";

// ── Types ────────────────────────────────────────────────────────────────────

interface ContentState {
  status: "idle" | "generating" | "done" | "error";
  streamText: string;
  contentData: unknown;
  error: string | null;
}

// ── Config ────────────────────────────────────────────────────────────────────

const CONTENT_TYPES = [
  { id: "captions", name: "Facebook Captions", icon: MessageSquare, desc: "10 platform-ready captions for Facebook & Instagram", time: "~30s" },
  { id: "tiktok_scripts", name: "TikTok Scripts", icon: Video, desc: "5 complete video scripts with hooks, shot lists & CTAs", time: "~45s" },
  { id: "design_briefs", name: "Design Briefs", icon: Palette, desc: "5 Canva-ready design briefs with layout directions", time: "~30s" },
  { id: "brand_strategy", name: "Brand Strategy", icon: BookOpen, desc: "Positioning statement, key messages, dos & don'ts", time: "~20s" },
  { id: "campaign_plan", name: "Campaign Calendar", icon: Calendar, desc: "30-day content calendar with 3 posts per week", time: "~40s" },
  { id: "campaign_strategy", name: "Campaign Strategy", icon: Target, desc: "Full TOFU / MOFU / BOFU funnel strategy", time: "~25s" },
  { id: "video_prompts", name: "AI Video Prompts", icon: Clapperboard, desc: "5 ready-to-use prompts for Kling, Runway, Sora & Pika", time: "~35s" },
];

// ── Props ─────────────────────────────────────────────────────────────────────

interface GenerationHubProps {
  briefId: string;
  briefName: string;
  existingContent: Record<string, unknown>;
  generationsUsed: number;
  generationsLimit: number;
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function GenerationHub({
  briefId,
  briefName,
  existingContent,
  generationsUsed,
  generationsLimit,
}: GenerationHubProps) {
  const [states, setStates] = useState<Record<string, ContentState>>(() => {
    const initial: Record<string, ContentState> = {};
    for (const ct of CONTENT_TYPES) {
      const existing = existingContent[ct.id];
      initial[ct.id] = {
        status: existing ? "done" : "idle",
        streamText: "",
        contentData: existing ?? null,
        error: null,
      };
    }
    return initial;
  });

  const [used, setUsed] = useState(generationsUsed);
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const ct of CONTENT_TYPES) {
      init[ct.id] = !!existingContent[ct.id];
    }
    return init;
  });
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [showSubModal, setShowSubModal] = useState(false);
  const [subModalMessage, setSubModalMessage] = useState("");

  function showToast(msg: string, type: "success" | "error") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }

  function toggleExpand(id: string) {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  async function generate(contentType: string) {
    setStates((prev) => ({
      ...prev,
      [contentType]: { status: "generating", streamText: "", contentData: null, error: null },
    }));

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brief_id: briefId, content_type: contentType }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Generation failed" }));
        if (err.error === "subscription_required") {
          setSubModalMessage(err.message ?? "Please subscribe to continue generating content.");
          setShowSubModal(true);
          setStates((prev) => ({
            ...prev,
            [contentType]: { status: "idle", streamText: "", contentData: prev[contentType].contentData, error: null },
          }));
          return;
        }
        setStates((prev) => ({
          ...prev,
          [contentType]: { status: "error", streamText: "", contentData: null, error: err.message ?? err.error },
        }));
        showToast(err.message ?? err.error, "error");
        return;
      }

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        fullText += chunk;
        setStates((prev) => ({
          ...prev,
          [contentType]: { ...prev[contentType], streamText: fullText },
        }));
      }

      // Error signal from server
      if (fullText.includes("__ERROR__:")) {
        const errMsg = fullText.split("__ERROR__:")[1]?.trim() ?? "Generation failed";
        setStates((prev) => ({
          ...prev,
          [contentType]: { status: "error", streamText: "", contentData: null, error: errMsg },
        }));
        showToast(errMsg, "error");
        return;
      }

      // Parse JSON
      let contentData: unknown = null;
      try {
        const cleaned = fullText.replace(/^```json\s*/i, "").replace(/\s*```$/, "").trim();
        contentData = JSON.parse(cleaned);
      } catch {
        const arrMatch = fullText.match(/\[[\s\S]*\]/);
        const objMatch = fullText.match(/\{[\s\S]*\}/);
        const jsonStr = arrMatch?.[0] ?? objMatch?.[0];
        try {
          contentData = jsonStr ? JSON.parse(jsonStr) : { raw: fullText };
        } catch {
          contentData = { raw: fullText };
        }
      }

      setStates((prev) => ({
        ...prev,
        [contentType]: { status: "done", streamText: fullText, contentData, error: null },
      }));
      setUsed((u) => u + 1);
      setExpanded((prev) => ({ ...prev, [contentType]: true }));
      showToast(`${CONTENT_TYPES.find((c) => c.id === contentType)?.name} generated!`, "success");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Generation failed";
      setStates((prev) => ({
        ...prev,
        [contentType]: { status: "error", streamText: "", contentData: null, error: msg },
      }));
      showToast(msg, "error");
    }
  }

  function copyAll(contentType: string) {
    const state = states[contentType];
    if (!state.contentData) return;
    navigator.clipboard.writeText(JSON.stringify(state.contentData, null, 2));
    showToast("Copied to clipboard", "success");
  }

  function downloadJson(contentType: string) {
    const state = states[contentType];
    if (!state.contentData) return;
    const blob = new Blob([JSON.stringify(state.contentData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${briefName.replace(/\s+/g, "-")}-${contentType}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Downloaded", "success");
  }

  const isUnlimited = generationsLimit === 999999;
  const usagePct = isUnlimited ? 0 : Math.min((used / generationsLimit) * 100, 100);

  return (
    <div className="space-y-4">
      {/* Usage bar */}
      <div className="rounded-xl border border-[#1e1e1e] bg-[#0f0f0f] px-5 py-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-[#555]">Generations used this month</span>
          <span className="text-xs font-semibold text-[#aaa]">
            {isUnlimited ? `${used} / Unlimited` : `${used} / ${generationsLimit}`}
          </span>
        </div>
        {!isUnlimited && (
          <div className="h-1 bg-[#1a1a1a] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${usagePct}%`,
                backgroundColor: usagePct > 80 ? "#ef4444" : "#C9A84C",
              }}
            />
          </div>
        )}
      </div>

      {/* Cards */}
      <div className="space-y-3">
        {CONTENT_TYPES.map((ct) => {
          const state = states[ct.id];
          const Icon = ct.icon;
          const isOpen = expanded[ct.id];

          return (
            <div
              key={ct.id}
              className="rounded-xl border border-[#1e1e1e] bg-[#0f0f0f] overflow-hidden"
            >
              {/* Header row */}
              <div className="flex items-center justify-between px-5 py-4 gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 border"
                    style={{ backgroundColor: "#C9A84C10", borderColor: "#C9A84C30" }}
                  >
                    <Icon className="h-4 w-4" style={{ color: "#C9A84C" }} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-white">{ct.name}</p>
                      {state.status === "done" && (
                        <CheckCircle className="h-3.5 w-3.5 flex-shrink-0" style={{ color: "#C9A84C" }} />
                      )}
                    </div>
                    <p className="text-xs text-[#555] truncate">{ct.desc}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  {state.status === "done" && (
                    <>
                      <button
                        onClick={() => copyAll(ct.id)}
                        title="Copy JSON"
                        className="p-2 rounded-lg text-[#555] hover:text-white hover:bg-[#1a1a1a] transition-all"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => downloadJson(ct.id)}
                        title="Download JSON"
                        className="p-2 rounded-lg text-[#555] hover:text-white hover:bg-[#1a1a1a] transition-all"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => generate(ct.id)}
                        title="Regenerate"
                        className="p-2 rounded-lg text-[#555] hover:text-white hover:bg-[#1a1a1a] transition-all"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => toggleExpand(ct.id)}
                        className="p-2 rounded-lg text-[#555] hover:text-white hover:bg-[#1a1a1a] transition-all"
                      >
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </button>
                    </>
                  )}

                  {state.status === "idle" && (
                    <button
                      onClick={() => generate(ct.id)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-[#080808] hover:opacity-90 transition-opacity"
                      style={{ backgroundColor: "#C9A84C" }}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Generate
                      <span className="text-[#0808088a] ml-0.5">{ct.time}</span>
                    </button>
                  )}

                  {state.status === "generating" && (
                    <div className="flex items-center gap-2 text-xs pr-1" style={{ color: "#C9A84C" }}>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Generating…</span>
                    </div>
                  )}

                  {state.status === "error" && (
                    <button
                      onClick={() => generate(ct.id)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-red-400/30 text-red-400 hover:bg-red-400/10 transition-all"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Retry
                    </button>
                  )}
                </div>
              </div>

              {/* Streaming preview */}
              {state.status === "generating" && state.streamText.length > 0 && (
                <div className="px-5 pb-4">
                  <div className="rounded-lg bg-[#080808] border border-[#1a1a1a] p-3 h-24 overflow-hidden relative">
                    <p className="text-[11px] text-[#444] font-mono leading-relaxed whitespace-pre-wrap">
                      {state.streamText.slice(-600)}
                      <span className="animate-pulse text-[#C9A84C]">▊</span>
                    </p>
                    <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-[#080808] to-transparent" />
                  </div>
                </div>
              )}

              {/* Error */}
              {state.status === "error" && state.error && (
                <div className="px-5 pb-4">
                  <div className="flex items-center gap-2 text-xs text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2.5">
                    <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                    {state.error}
                  </div>
                </div>
              )}

              {/* Formatted content */}
              {state.status === "done" && isOpen && state.contentData != null && (
                <div className="border-t border-[#141414] px-5 py-5">
                  <ContentDisplay
                    contentType={ct.id}
                    data={state.contentData}
                    onToast={showToast}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Subscription required modal */}
      {showSubModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowSubModal(false)} />
          <div className="relative bg-[#111] border border-[#222] rounded-2xl shadow-2xl w-full max-w-sm p-7">
            <div className="flex justify-center mb-4">
              <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ backgroundColor: "#C9A84C20" }}>
                <Lock className="h-6 w-6" style={{ color: "#C9A84C" }} />
              </div>
            </div>
            <h3 className="text-lg font-bold text-white text-center mb-2">Subscription Required</h3>
            <p className="text-sm text-[#888] text-center mb-6">{subModalMessage}</p>
            <div className="flex gap-3">
              <a
                href="mailto:hnin.business111@gmail.com"
                className="flex-1 text-center px-4 py-2.5 rounded-xl border border-[#2a2a2a] text-sm text-[#888] hover:text-white hover:border-[#444] transition-colors"
              >
                Contact Support
              </a>
              <Link
                href="/dashboard/billing"
                className="flex-1 text-center px-4 py-2.5 rounded-xl text-sm font-semibold text-[#080808] hover:opacity-90 transition-opacity"
                style={{ backgroundColor: "#C9A84C" }}
                onClick={() => setShowSubModal(false)}
              >
                View Plans
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-2xl text-sm font-medium border animate-in fade-in slide-in-from-bottom-2 duration-200 ${
            toast.type === "success"
              ? "bg-[#0f0f0f] border-[#C9A84C30] text-white"
              : "bg-[#0f0f0f] border-red-400/30 text-red-400"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle className="h-4 w-4 flex-shrink-0" style={{ color: "#C9A84C" }} />
          ) : (
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
          )}
          {toast.msg}
        </div>
      )}
    </div>
  );
}
