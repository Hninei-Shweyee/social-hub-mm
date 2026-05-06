"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Loader2, CheckCircle2 } from "lucide-react";
import Link from "next/link";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    async function verifyToken() {
      const supabase = createClient();

      // PKCE flow: ?token_hash=xxx&type=recovery
      const tokenHash = searchParams.get("token_hash");
      const type = searchParams.get("type");

      // Implicit flow: #access_token=xxx in hash
      const hash = window.location.hash;
      const hashParams = new URLSearchParams(hash.slice(1));
      const accessToken = hashParams.get("access_token");
      const refreshToken = hashParams.get("refresh_token");

      if (tokenHash && type === "recovery") {
        const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "recovery" });
        if (error) setError("This reset link has expired. Please request a new one.");
      } else if (accessToken && refreshToken) {
        await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
      } else {
        setError("Invalid or missing reset token. Please request a new password reset link.");
      }

      setVerifying(false);
    }
    verifyToken();
  }, [searchParams]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({ password });

      if (updateError) {
        setError(updateError.message);
        return;
      }

      setDone(true);
      setTimeout(() => router.push("/dashboard"), 2000);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (verifying) {
    return (
      <div className="flex items-center justify-center gap-2 text-[#666]">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span className="text-sm">Verifying reset link…</span>
      </div>
    );
  }

  if (done) {
    return (
      <div className="text-center">
        <CheckCircle2 className="h-10 w-10 mx-auto mb-3" style={{ color: "#C9A84C" }} />
        <h3 className="text-white font-semibold mb-1">Password updated!</h3>
        <p className="text-sm text-[#666]">Redirecting you to the dashboard…</p>
      </div>
    );
  }

  if (error && !password) {
    return (
      <div className="text-center">
        <p className="text-sm text-red-400 mb-4 leading-relaxed">{error}</p>
        <Link href="/forgot-password" className="text-sm font-medium hover:text-white transition-colors" style={{ color: "#C9A84C" }}>
          Request a new reset link →
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-sm font-medium text-[#aaa] block mb-1.5">New Password</label>
        <Input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Min. 6 characters"
          required
          className="bg-[#141414] border-[#2a2a2a] text-white placeholder:text-[#444] focus-visible:ring-0 focus-visible:border-[#C9A84C]"
        />
      </div>
      <div>
        <label className="text-sm font-medium text-[#aaa] block mb-1.5">Confirm New Password</label>
        <Input
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder="••••••••"
          required
          className="bg-[#141414] border-[#2a2a2a] text-white placeholder:text-[#444] focus-visible:ring-0 focus-visible:border-[#C9A84C]"
        />
      </div>

      {error && (
        <p className="text-sm text-red-400 bg-red-950/40 border border-red-900/50 rounded-lg p-3">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 rounded-lg text-sm font-semibold text-[#080808] transition-opacity hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2"
        style={{ backgroundColor: "#C9A84C" }}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Set New Password
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#080808] p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-0.5">
            <span className="text-2xl font-bold text-white tracking-tight">Social Hub</span>
            <span className="text-2xl font-bold tracking-tight" style={{ color: "#C9A84C" }}>.mm</span>
          </Link>
          <p className="text-[#555] text-sm mt-2">Set a new password</p>
        </div>

        <div className="rounded-2xl border border-[#1e1e1e] bg-[#0f0f0f] p-6">
          <Suspense fallback={
            <div className="flex items-center justify-center gap-2 text-[#666]">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm">Loading…</span>
            </div>
          }>
            <ResetPasswordForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
