import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import BillingClient from "./BillingClient";
import { type Profile, type Subscription, type PaymentMethod } from "@/types/database";

export default async function BillingPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Fetch profile, active subscription, and payment methods in parallel
  const [{ data: rawProfile }, { data: rawSubscription }, { data: rawPaymentMethods }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", user.id)
      .eq("status", "active")
      .gte("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("payment_methods")
      .select("*")
      .eq("is_active", true)
      .order("sort_order"),
  ]);

  const profile = rawProfile as Profile | null;
  const subscription = rawSubscription as Subscription | null;
  const paymentMethods = (rawPaymentMethods ?? []) as PaymentMethod[];

  return (
    <BillingClient
      profile={profile}
      activeSubscription={subscription}
      paymentMethods={paymentMethods}
    />
  );
}
