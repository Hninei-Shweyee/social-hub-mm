import { Plug } from "lucide-react";

const integrations = [
  { name: "Canva", emoji: "🎨", desc: "Auto-fill design briefs into Canva templates", status: "coming" },
  { name: "Facebook", emoji: "📘", desc: "Post captions directly to your Facebook page", status: "coming" },
  { name: "Telegram", emoji: "✈️", desc: "Send content and receive notifications via Telegram", status: "coming" },
  { name: "Google Sheets", emoji: "📊", desc: "Export campaign calendars to Google Sheets", status: "coming" },
];

export default function IntegrationsPage() {
  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-xl font-bold text-white">Integrations</h1>
        <p className="text-sm text-[#555] mt-1">Connect your favourite tools to automate your workflow</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {integrations.map((item) => (
          <div
            key={item.name}
            className="rounded-xl border border-[#1e1e1e] bg-[#0f0f0f] p-5 flex items-start gap-4"
          >
            <span className="text-2xl leading-none mt-0.5">{item.emoji}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-white">{item.name}</p>
                <span
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: "#C9A84C15", color: "#C9A84C", border: "1px solid #C9A84C30" }}
                >
                  Coming Soon
                </span>
              </div>
              <p className="text-xs text-[#555] mt-1 leading-relaxed">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-xl border border-[#1e1e1e] bg-[#0a0a0a] p-5 flex items-center gap-4">
        <Plug className="h-5 w-5 flex-shrink-0 text-[#333]" />
        <p className="text-xs text-[#444] leading-relaxed">
          Integrations are being built. You&apos;ll be notified when they&apos;re ready.
          In the meantime, content can be copied and pasted into any platform.
        </p>
      </div>
    </div>
  );
}
