"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import Link from "next/link";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  );
}

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleGoogleSignup() {
    setOauthLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/onboarding`,
        },
      });
    } catch {
      setError("Failed to connect to Google. Please try again.");
      setOauthLoading(false);
    }
  }

  async function handleSignup(e: React.FormEvent) {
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
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName, business_name: businessName },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding`,
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      if (data.session) {
        router.push("/onboarding");
        router.refresh();
        return;
      }

      setSuccess(true);
    } catch {
      setError("Cannot connect to server. Please check your Supabase credentials in .env.local.");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#080808] p-4">
        <div className="w-full max-w-sm text-center">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-5"
            style={{ backgroundColor: "#C9A84C20", border: "1px solid #C9A84C40" }}
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="#C9A84C" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Check your email</h2>
          <p className="text-sm text-[#666] mb-6">
            We sent a confirmation link to{" "}
            <span className="text-[#aaa]">{email}</span>. Click it to activate your account.
          </p>
          <Link href="/login" className="text-sm font-medium hover:text-white transition-colors" style={{ color: "#C9A84C" }}>
            Back to sign in →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#080808] p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-0.5">
            <span className="text-2xl font-bold text-white tracking-tight">Social Hub</span>
            <span className="text-2xl font-bold tracking-tight" style={{ color: "#C9A84C" }}>.mm</span>
          </Link>
          <p className="text-[#555] text-sm mt-2">Create your account</p>
        </div>

        {/* Google OAuth */}
        <button
          onClick={handleGoogleSignup}
          disabled={oauthLoading}
          className="w-full flex items-center justify-center gap-3 py-2.5 rounded-lg border border-[#2a2a2a] bg-[#0f0f0f] text-sm font-medium text-[#ccc] hover:bg-[#141414] hover:border-[#333] transition-all disabled:opacity-60 mb-4"
        >
          {oauthLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleIcon />}
          Continue with Google
        </button>

        {/* Divider */}
        <div className="flex items-center gap-3 mb-4">
          <span className="flex-1 h-px bg-[#1e1e1e]" />
          <span className="text-xs text-[#444]">or</span>
          <span className="flex-1 h-px bg-[#1e1e1e]" />
        </div>

        {/* Email form */}
        <div className="rounded-2xl border border-[#1e1e1e] bg-[#0f0f0f] p-6">
          <form onSubmit={handleSignup} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[#888] block mb-1.5">Full Name</label>
                <Input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ma Hnin"
                  required
                  className="bg-[#141414] border-[#2a2a2a] text-white placeholder:text-[#444] focus-visible:ring-0 focus-visible:border-[#C9A84C] text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#888] block mb-1.5">Business Name</label>
                <Input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="My Shop"
                  className="bg-[#141414] border-[#2a2a2a] text-white placeholder:text-[#444] focus-visible:ring-0 focus-visible:border-[#C9A84C] text-sm"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-[#888] block mb-1.5">Email</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="bg-[#141414] border-[#2a2a2a] text-white placeholder:text-[#444] focus-visible:ring-0 focus-visible:border-[#C9A84C] text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[#888] block mb-1.5">Password</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 6 characters"
                required
                className="bg-[#141414] border-[#2a2a2a] text-white placeholder:text-[#444] focus-visible:ring-0 focus-visible:border-[#C9A84C] text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[#888] block mb-1.5">Confirm Password</label>
              <Input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="••••••••"
                required
                className="bg-[#141414] border-[#2a2a2a] text-white placeholder:text-[#444] focus-visible:ring-0 focus-visible:border-[#C9A84C] text-sm"
              />
            </div>

            {error && (
              <p className="text-sm text-red-400 bg-red-950/40 border border-red-900/50 rounded-lg p-3 leading-relaxed">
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
              Create Account
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-[#555] mt-4">
          Already have an account?{" "}
          <Link href="/login" className="font-medium hover:text-white transition-colors" style={{ color: "#C9A84C" }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
