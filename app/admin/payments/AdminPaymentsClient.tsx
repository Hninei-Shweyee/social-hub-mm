"use client";

import { useState, useTransition } from "react";
import { Check, X, Eye, Search, Loader2, TrendingUp, Clock, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatMMK, type PlanType } from "@/types/database";
import { useRouter } from "next/navigation";

type PaymentRow = {
  id: string;
  user_id: string;
  plan: PlanType;
  amount_mmk: number;
  screenshot_url: string | null;
  status: "pending" | "approved" | "rejected";
  rejection_reason: string | null;
  approved_at: string | null;
  created_at: string;
  profiles: { email: string | null; full_name: string | null } | null;
  payment_methods: { name: string } | null;
};

interface AdminPaymentsClientProps {
  payments: PaymentRow[];
  stats: { pending: number; approvedThisMonth: number; revenueThisMonth: number };
}

type FilterTab = "all" | "pending" | "approved" | "rejected";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

export default function AdminPaymentsClient({ payments: initialPayments, stats }: AdminPaymentsClientProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [payments, setPayments] = useState(initialPayments);
  const [tab, setTab] = useState<FilterTab>("all");
  const [search, setSearch] = useState("");
  const [proofUrl, setProofUrl] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<PaymentRow | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [processing, setProcessing] = useState<string | null>(null);

  const filtered = payments.filter((p) => {
    if (tab !== "all" && p.status !== tab) return false;
    if (search) {
      const s = search.toLowerCase();
      const name = p.profiles?.full_name?.toLowerCase() ?? "";
      const email = p.profiles?.email?.toLowerCase() ?? "";
      if (!name.includes(s) && !email.includes(s)) return false;
    }
    return true;
  });

  async function handleApprove(payment: PaymentRow) {
    setProcessing(payment.id);

    const res = await fetch("/api/admin/approve-payment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentId: payment.id, userId: payment.user_id, plan: payment.plan }),
    });

    if (!res.ok) {
      const { error } = await res.json();
      alert("Failed to approve: " + error);
      setProcessing(null);
      return;
    }

    const now = new Date().toISOString();
    setPayments((prev) =>
      prev.map((p) => p.id === payment.id ? { ...p, status: "approved" as const, approved_at: now } : p)
    );
    setProcessing(null);
    startTransition(() => router.refresh());
  }

  async function handleReject() {
    if (!rejectTarget || !rejectReason.trim()) return;
    setProcessing(rejectTarget.id);

    const res = await fetch("/api/admin/reject-payment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentId: rejectTarget.id, reason: rejectReason.trim() }),
    });

    if (!res.ok) {
      const { error } = await res.json();
      alert("Failed to reject: " + error);
      setProcessing(null);
      return;
    }

    setPayments((prev) =>
      prev.map((p) => p.id === rejectTarget.id ? { ...p, status: "rejected" as const, rejection_reason: rejectReason } : p)
    );
    setRejectTarget(null);
    setRejectReason("");
    setProcessing(null);
    startTransition(() => router.refresh());
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
        <p className="text-gray-500 mt-1">Review and approve customer payments.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        {[
          { label: "Pending Review", value: stats.pending, icon: Clock, color: "text-amber-600 bg-amber-50" },
          { label: "Approved This Month", value: stats.approvedThisMonth, icon: TrendingUp, color: "text-green-600 bg-green-50" },
          { label: "Revenue This Month", value: formatMMK(stats.revenueThisMonth), icon: DollarSign, color: "text-indigo-600 bg-indigo-50" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex items-start gap-4">
            <div className={`p-2.5 rounded-lg ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{value}</div>
              <div className="text-sm text-gray-500 mt-0.5">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
        <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-3">
          {/* Tabs */}
          <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
            {(["all", "pending", "approved", "rejected"] as FilterTab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors capitalize ${
                  tab === t ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9 text-sm"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {["User", "Plan", "Amount", "Method", "Submitted", "Status", "Actions"].map((h) => (
                  <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3 first:pl-6 last:pr-6">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center text-gray-400 py-12 text-sm">
                    No payments found.
                  </td>
                </tr>
              )}
              {filtered.map((payment) => (
                <tr key={payment.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-4 pl-6">
                    <div className="font-medium text-gray-900">
                      {payment.profiles?.full_name ?? "Unknown"}
                    </div>
                    <div className="text-xs text-gray-400">{payment.profiles?.email}</div>
                  </td>
                  <td className="px-4 py-4 capitalize">
                    <span className="font-medium text-gray-800">{payment.plan}</span>
                  </td>
                  <td className="px-4 py-4 font-mono text-gray-800">
                    {formatMMK(payment.amount_mmk)}
                  </td>
                  <td className="px-4 py-4 text-gray-600">
                    {payment.payment_methods?.name ?? "-"}
                  </td>
                  <td className="px-4 py-4 text-gray-500 text-xs">
                    {new Date(payment.created_at).toLocaleDateString("en-GB", {
                      day: "2-digit", month: "short", year: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_COLORS[payment.status]}`}>
                      {payment.status}
                    </span>
                    {payment.rejection_reason && (
                      <div className="text-xs text-gray-400 mt-0.5 max-w-32 truncate" title={payment.rejection_reason}>
                        {payment.rejection_reason}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-4 pr-6">
                    <div className="flex items-center gap-2">
                      {payment.screenshot_url && (
                        <button
                          onClick={() => setProofUrl(payment.screenshot_url)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                          title="View proof"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      )}
                      {payment.status === "pending" && (
                        <>
                          <button
                            onClick={() => handleApprove(payment)}
                            disabled={!!processing}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-green-600 hover:bg-green-50 transition-colors disabled:opacity-50"
                            title="Approve"
                          >
                            {processing === payment.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Check className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            onClick={() => setRejectTarget(payment)}
                            disabled={!!processing}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                            title="Reject"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Proof lightbox */}
      {proofUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setProofUrl(null)}
        >
          <div className="relative max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={proofUrl} alt="Payment proof" className="w-full rounded-xl shadow-2xl object-contain max-h-[80vh]" />
            <button
              onClick={() => setProofUrl(null)}
              className="absolute -top-4 -right-4 bg-white rounded-full p-1.5 shadow-lg text-gray-600 hover:text-gray-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Reject modal */}
      {rejectTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">Reject Payment</h3>
            <p className="text-sm text-gray-500 mb-4">
              Provide a reason so the customer knows why their payment was rejected.
            </p>
            <Textarea
              placeholder="e.g. Screenshot is unclear. Please resend with a clear screenshot showing the transaction ID."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
              className="mb-4 text-sm"
            />
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => { setRejectTarget(null); setRejectReason(""); }}>
                Cancel
              </Button>
              <Button
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                onClick={handleReject}
                disabled={!rejectReason.trim() || !!processing}
              >
                {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : "Reject Payment"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
