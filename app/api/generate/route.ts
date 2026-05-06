import { createClient } from "@/lib/supabase/server";
import OpenAI from "openai";
import { NextRequest } from "next/server";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const PLAN_LIMITS: Record<string, number> = {
  free: 3,
  starter: 20,
  growth: 100,
  pro: 999999,
};

function buildBriefContext(brief: Record<string, unknown>): string {
  const persona = (brief.buyer_persona as Record<string, unknown>) ?? {};
  return [
    `Business Name: ${brief.business_name ?? "Unknown"}`,
    `Industry: ${brief.industry ?? "Unknown"}`,
    `Objectives: ${brief.objective ?? "Not specified"}`,
    `Product/Service: ${brief.product_type ?? "Not specified"}`,
    `Product Features: ${brief.product_features ?? "Not specified"}`,
    `Product Benefits: ${brief.product_benefits ?? "Not specified"}`,
    `Why Buy From Us: ${brief.why_buy ?? "Not specified"}`,
    `Unique Selling Point: ${brief.usp ?? "Not specified"}`,
    `Competitors: ${Array.isArray(brief.competitors) ? brief.competitors.join(", ") : "None listed"}`,
    `Target Age Range: ${persona.age_min ?? 18}–${persona.age_max ?? 65}`,
    `Target Gender: ${persona.gender ?? "All"}`,
    `Target Locations: ${Array.isArray(persona.locations) ? persona.locations.join(", ") : "Nationwide"}`,
    `Target Occupation: ${persona.occupation ?? "Not specified"}`,
    `Target Income Level: ${persona.income ?? "Middle"}`,
    `Customer Pain Points: ${brief.customer_pain_points ?? "Not specified"}`,
    `Brand Story: ${brief.brand_story ?? "Not specified"}`,
    `Brand Tone: ${brief.brand_tone ?? "Professional"}`,
    `Primary Color: ${brief.primary_color ?? "#000000"}`,
    `Secondary Color: ${brief.secondary_color ?? "#ffffff"}`,
    `Content Language Preference: ${(persona.content_language as string) ?? "both"}`,
    `Call to Action: ${brief.cta ?? "Contact us"}`,
  ].join("\n");
}

function getContentPrompt(contentType: string): string {
  const jsonOnly =
    "Output ONLY valid JSON. No markdown, no explanation, no code fences. Raw JSON only.";

  switch (contentType) {
    case "captions":
      return `Generate 10 Facebook/Instagram captions for this business. Make them culturally genuine for Myanmar audiences, varied across goals (awareness, engagement, sales).
${jsonOnly}
Schema: [{"id":1,"platform":"Facebook","goal":"awareness","caption_en":"...","caption_mm":"...","hashtags":["#tag1","#tag2"],"suggested_post_time":"9:00 AM Tuesday","emoji_suggestions":"🌟✨"}]`;

    case "tiktok_scripts":
      return `Generate 5 engaging TikTok video scripts with strong hooks, culturally appropriate for Myanmar.
${jsonOnly}
Schema: [{"id":1,"title":"...","hook_en":"...","hook_mm":"...","body_script_en":"...","body_script_mm":"...","cta_en":"...","cta_mm":"...","on_screen_text":["text1","text2"],"shot_list":["Shot 1: ...","Shot 2: ..."],"trending_audio_suggestion":"...","duration_seconds":30}]`;

    case "design_briefs":
      return `Generate 5 social media design briefs giving clear direction for a Canva user.
${jsonOnly}
Schema: [{"id":1,"post_type":"feed","headline_en":"...","headline_mm":"...","subheadline_en":"...","subheadline_mm":"...","layout_description":"...","color_usage":"...","imagery_direction":"...","cta_placement":"...","canva_template_suggestion":"..."}]`;

    case "brand_strategy":
      return `Create a complete brand strategy document.
${jsonOnly}
Schema: {"positioning_statement":"...","brand_voice_description":"...","key_messages":["msg1","msg2","msg3"],"dos":["do1","do2","do3","do4","do5"],"donts":["dont1","dont2","dont3","dont4","dont5"],"target_audience_summary":"...","competitive_advantage":"..."}`;

    case "campaign_plan":
      return `Create a 30-day social media campaign calendar with 3 posts per week across 4 weeks.
${jsonOnly}
Schema: {"month_overview":"...","weekly_plan":[{"week":1,"theme":"...","posts":[{"day":"Monday","content_type":"caption","goal":"awareness","platform":"Facebook","one_line_brief_en":"...","one_line_brief_mm":"..."},{"day":"Wednesday","content_type":"video","goal":"engagement","platform":"TikTok","one_line_brief_en":"...","one_line_brief_mm":"..."},{"day":"Friday","content_type":"caption","goal":"sales","platform":"Instagram","one_line_brief_en":"...","one_line_brief_mm":"..."}]},{"week":2,"theme":"...","posts":[{"day":"Monday","content_type":"caption","goal":"awareness","platform":"Facebook","one_line_brief_en":"...","one_line_brief_mm":"..."},{"day":"Wednesday","content_type":"video","goal":"engagement","platform":"TikTok","one_line_brief_en":"...","one_line_brief_mm":"..."},{"day":"Friday","content_type":"caption","goal":"sales","platform":"Instagram","one_line_brief_en":"...","one_line_brief_mm":"..."}]},{"week":3,"theme":"...","posts":[{"day":"Monday","content_type":"caption","goal":"awareness","platform":"Facebook","one_line_brief_en":"...","one_line_brief_mm":"..."},{"day":"Wednesday","content_type":"video","goal":"engagement","platform":"TikTok","one_line_brief_en":"...","one_line_brief_mm":"..."},{"day":"Friday","content_type":"caption","goal":"sales","platform":"Instagram","one_line_brief_en":"...","one_line_brief_mm":"..."}]},{"week":4,"theme":"...","posts":[{"day":"Monday","content_type":"caption","goal":"awareness","platform":"Facebook","one_line_brief_en":"...","one_line_brief_mm":"..."},{"day":"Wednesday","content_type":"video","goal":"engagement","platform":"TikTok","one_line_brief_en":"...","one_line_brief_mm":"..."},{"day":"Friday","content_type":"caption","goal":"sales","platform":"Instagram","one_line_brief_en":"...","one_line_brief_mm":"..."}]}]}`;

    case "campaign_strategy":
      return `Create a full-funnel TOFU/MOFU/BOFU campaign strategy.
${jsonOnly}
Schema: {"funnel_overview":"...","tofu":{"goal":"...","content_ideas":["idea1","idea2","idea3"],"budget_percentage":40,"kpis":["kpi1","kpi2"]},"mofu":{"goal":"...","content_ideas":["idea1","idea2","idea3"],"budget_percentage":35,"kpis":["kpi1","kpi2"]},"bofu":{"goal":"...","content_ideas":["idea1","idea2","idea3"],"budget_percentage":25,"kpis":["kpi1","kpi2"]},"recommended_ad_budget_usd":300,"timeline_weeks":8}`;

    case "video_prompts":
      return `Generate 5 AI video prompts ready to paste into AI video tools (Sora, Runway, Kling, Pika). Pick the best tool per prompt.
${jsonOnly}
Schema: [{"id":1,"title":"...","platform":"TikTok","ai_platform_recommendation":"Kling","full_video_prompt":"...","scene_breakdown":["Scene 1: ...","Scene 2: ..."],"visual_style":"...","mood":"...","duration_seconds":15,"voiceover_script_en":"...","voiceover_script_mm":"...","on_screen_text":["text1","text2"],"music_mood":"...","usage_instructions":"Step 1: ...\nStep 2: ...\nStep 3: ..."}]`;

    default:
      return "Generate helpful marketing content for this business.";
  }
}

export async function POST(req: NextRequest) {
  try {
    const { brief_id, content_type } = await req.json();

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return new Response("Unauthorized", { status: 401 });

    const { data: rawProfile } = await supabase
      .from("profiles")
      .select("plan, generations_used")
      .eq("id", user.id)
      .single();

    const profile = rawProfile as { plan: string; generations_used: number } | null;
    const plan = profile?.plan ?? "free";
    const used = profile?.generations_used ?? 0;

    if (plan === "free") {
      if (used >= PLAN_LIMITS.free) {
        return Response.json(
          { error: "subscription_required", message: "You've used all 3 free trial generations. Subscribe to continue." },
          { status: 403 }
        );
      }
    } else {
      const { data: activeSub } = await supabase
        .from("subscriptions")
        .select("id, expires_at")
        .eq("user_id", user.id)
        .eq("status", "active")
        .gte("expires_at", new Date().toISOString())
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!activeSub) {
        return Response.json(
          { error: "subscription_required", message: "Your subscription has expired or is pending approval. Please renew your plan." },
          { status: 403 }
        );
      }

      const limit = PLAN_LIMITS[plan] ?? 20;
      if (plan !== "pro" && used >= limit) {
        return Response.json(
          { error: "limit_reached", message: `Generation limit reached (${used}/${limit}). Upgrade your plan to continue.` },
          { status: 403 }
        );
      }
    }

    const { data: brief } = await supabase
      .from("briefs")
      .select("*")
      .eq("id", brief_id)
      .eq("user_id", user.id)
      .single();

    if (!brief) return new Response("Brief not found", { status: 404 });

    const briefContext = buildBriefContext(brief as Record<string, unknown>);
    const systemPrompt = `You are an expert social media marketing strategist specializing in Myanmar's market. You understand Myanmar culture, consumer behavior, and the local business landscape. You write in a way that resonates with Myanmar audiences. Always match the brand's tone of voice. When outputting Burmese content, use natural, conversational Burmese — not direct translation. Business context:\n${briefContext}`;
    const userPrompt = getContentPrompt(content_type);

    const encoder = new TextEncoder();
    let fullText = "";

    const stream = new ReadableStream({
      async start(controller) {
        try {
          const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userPrompt },
            ],
            stream: true,
          });

          for await (const chunk of completion) {
            const text = chunk.choices[0]?.delta?.content ?? "";
            if (text) {
              fullText += text;
              controller.enqueue(encoder.encode(text));
            }
          }

          // Parse JSON
          let contentData: unknown;
          try {
            const cleaned = fullText
              .replace(/^```json\s*/i, "")
              .replace(/\s*```$/, "")
              .trim();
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

          // Replace old record for this (brief, content_type)
          await supabase
            .from("generated_content")
            .delete()
            .eq("brief_id", brief_id)
            .eq("user_id", user.id)
            .eq("content_type", content_type);

          await supabase.from("generated_content").insert({
            brief_id,
            user_id: user.id,
            content_type,
            content_data: contentData,
            status: "completed",
          });

          await supabase
            .from("profiles")
            .update({ generations_used: used + 1 })
            .eq("id", user.id);

          controller.close();
        } catch (e) {
          let msg = "Generation failed";
          if (e instanceof Error) {
            const raw = e.message;
            console.error("[generate] OpenAI error:", raw);
            if (raw.toLowerCase().includes("api key") || raw.toLowerCase().includes("api_key") || raw.toLowerCase().includes("incorrect api key")) {
              msg = "Invalid OpenAI API key. Check OPENAI_API_KEY in your .env.local file.";
            } else if (raw.toLowerCase().includes("quota") || raw.toLowerCase().includes("rate limit") || raw.toLowerCase().includes("insufficient_quota")) {
              msg = "OpenAI quota exceeded. Add credits at platform.openai.com/settings/billing.";
            } else {
              msg = raw;
            }
          }
          controller.enqueue(encoder.encode(`\n__ERROR__:${msg}`));
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Accel-Buffering": "no",
        "Cache-Control": "no-cache",
      },
    });
  } catch {
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
