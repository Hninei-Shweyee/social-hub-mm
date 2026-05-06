import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: NextRequest) {
  // Verify caller is the admin
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { paymentId, userId, plan } = await req.json();
  const admin = createAdminClient();
  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

  const [r1, r2, r3] = await Promise.all([
    admin.from("manual_payments").update({ status: "approved", approved_at: now, approved_by: user.email }).eq("id", paymentId),
    admin.from("subscriptions").update({ status: "active", started_at: now, expires_at: expiresAt }).eq("payment_id", paymentId),
    admin.from("profiles").update({ plan, generations_used: 0 }).eq("id", userId),
  ]);

  if (r1.error || r2.error || r3.error) {
    return NextResponse.json({ error: r1.error?.message ?? r2.error?.message ?? r3.error?.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
