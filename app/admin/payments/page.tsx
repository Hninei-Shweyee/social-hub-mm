import { createAdminClient } from "@/lib/supabase/admin";
import AdminPaymentsClient from "./AdminPaymentsClient";
import type { PlanType, PaymentStatus } from "@/types/database";

export const dynamic = "force-dynamic";

type PaymentRow = {
  id: string;
  user_id: string;
  plan: PlanType;
  amount_mmk: number;
  screenshot_url: string | null;
  status: PaymentStatus;
  rejection_reason: string | null;
  approved_at: string | null;
  created_at: string;
  profiles: { email: string | null; full_name: string | null } | null;
  payment_methods: { name: string } | null;
};

export default async function AdminPaymentsPage() {
  const supabase = createAdminClient();

  // Fetch all payments — cast to our explicit type since Supabase can't infer joined shapes
  const { data } = await supabase
    .from("manual_payments")
    .select(`
      id, user_id, plan, amount_mmk, screenshot_url, status,
      rejection_reason, approved_at, created_at,
      profiles:user_id ( email, full_name ),
      payment_methods:payment_method_id ( name )
    `)
    .order("created_at", { ascending: false });

  const payments = (data ?? []) as unknown as PaymentRow[];

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const pending = payments.filter((p) => p.status === "pending").length;
  const approvedThisMonth = payments.filter(
    (p) => p.status === "approved" && p.approved_at && p.approved_at >= startOfMonth
  ).length;
  const revenueThisMonth = payments
    .filter((p) => p.status === "approved" && p.approved_at && p.approved_at >= startOfMonth)
    .reduce((sum, p) => sum + p.amount_mmk, 0);

  return (
    <AdminPaymentsClient
      payments={payments}
      stats={{ pending, approvedThisMonth, revenueThisMonth }}
    />
  );
}
