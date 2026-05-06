import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { paymentId, reason } = await req.json();
  const admin = createAdminClient();

  const [r1, r2] = await Promise.all([
    admin.from("manual_payments").update({ status: "rejected", rejection_reason: reason }).eq("id", paymentId),
    admin.from("subscriptions").update({ status: "rejected" }).eq("payment_id", paymentId),
  ]);

  if (r1.error || r2.error) {
    return NextResponse.json({ error: r1.error?.message ?? r2.error?.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
