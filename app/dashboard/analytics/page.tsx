import { BarChart3 } from "lucide-react";

export default function AnalyticsPage() {
  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-xl font-bold text-white">Analytics</h1>
        <p className="text-sm text-[#555] mt-1">Track your content performance and growth</p>
      </div>

      <div className="rounded-2xl border border-[#1e1e1e] border-dashed bg-[#0a0a0a] py-24 text-center">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 border"
          style={{ backgroundColor: "#C9A84C10", borderColor: "#C9A84C30" }}
        >
          <BarChart3 className="h-6 w-6" style={{ color: "#C9A84C" }} />
        </div>
        <h3 className="text-white font-semibold mb-2">Analytics coming soon</h3>
        <p className="text-sm text-[#555] max-w-xs mx-auto">
          Automated Facebook Analytics reports with plain-language recommendations will be available in the next update.
        </p>
      </div>
    </div>
  );
}
