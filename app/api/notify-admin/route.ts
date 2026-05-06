import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const adminEmail = process.env.ADMIN_EMAIL;
  const resendKey = process.env.RESEND_API_KEY;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  if (!adminEmail || !resendKey) {
    return NextResponse.json({ ok: false, error: "Not configured" }, { status: 500 });
  }

  const body = await req.json();
  const { paymentId, plan, amount, paymentMethod, userEmail } = body;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Social Hub.mm <notifications@socialhub.mm>",
      to: adminEmail,
      subject: `New Payment Submitted — ${plan} — ${userEmail}`,
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:24px;">
          <h2 style="color:#4f46e5;margin-top:0;">New Payment Submitted</h2>
          <table style="width:100%;border-collapse:collapse;">
            <tr><td style="padding:8px 0;color:#6b7280;font-size:14px;">Customer</td><td style="padding:8px 0;font-weight:600;font-size:14px;">${userEmail}</td></tr>
            <tr><td style="padding:8px 0;color:#6b7280;font-size:14px;">Plan</td><td style="padding:8px 0;font-weight:600;font-size:14px;">${plan}</td></tr>
            <tr><td style="padding:8px 0;color:#6b7280;font-size:14px;">Amount</td><td style="padding:8px 0;font-weight:600;font-size:14px;">${Number(amount).toLocaleString()} MMK</td></tr>
            <tr><td style="padding:8px 0;color:#6b7280;font-size:14px;">Payment Method</td><td style="padding:8px 0;font-weight:600;font-size:14px;">${paymentMethod}</td></tr>
            <tr><td style="padding:8px 0;color:#6b7280;font-size:14px;">Payment ID</td><td style="padding:8px 0;font-size:12px;color:#9ca3af;">${paymentId}</td></tr>
          </table>
          <div style="margin-top:24px;">
            <a href="${appUrl}/admin/payments" style="display:inline-block;background:#4f46e5;color:#fff;text-decoration:none;padding:12px 24px;border-radius:8px;font-size:14px;font-weight:600;">
              Review Payment →
            </a>
          </div>
        </div>
      `,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    console.error("Resend error:", err);
    return NextResponse.json({ ok: false, error: err }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
