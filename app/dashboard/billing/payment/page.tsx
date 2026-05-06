import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PLAN_CONFIG, type PlanType } from "@/types/database";
import PaymentClient from "./PaymentClient";

interface PaymentPageProps {
  searchParams: { plan?: string };
}

export default async function PaymentPage({ searchParams }: PaymentPageProps) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const plan = (searchParams.plan ?? "") as PlanType;
  if (!PLAN_CONFIG[plan] || plan === "free") redirect("/dashboard/billing");

  const { data: paymentMethods } = await supabase
    .from("payment_methods")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");

  return (
    <PaymentClient
      plan={plan}
      userId={user.id}
      userEmail={user.email ?? ""}
      paymentMethods={paymentMethods ?? []}
    />
  );
}
