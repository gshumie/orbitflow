"use client";

import { useState } from "react";
import { Lock, Mail, Sparkles, X } from "lucide-react";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
  sanitizeAuthCredentials,
} from "@/lib/supabase";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: () => void;
  onEnterDemo: () => void;
}

export function AuthModal({
  isOpen,
  onClose,
  onAuthenticated,
  onEnterDemo,
}: AuthModalProps) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const supabaseReady = isSupabaseConfigured();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const sanitized = sanitizeAuthCredentials(email, password);
    if (!sanitized.ok) {
      setError(sanitized.error);
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError(
        "Supabase Auth is not configured in .env yet. Use Instant Demo Mode or add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
      );
      return;
    }

    setLoading(true);
    try {
      if (mode === "signin") {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: sanitized.email,
          password: sanitized.password,
        });
        if (signInErr) {
          setError(signInErr.message);
          return;
        }
        onAuthenticated();
        onClose();
      } else {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: sanitized.email,
          password: sanitized.password,
        });
        if (signUpErr) {
          setError(signUpErr.message);
          return;
        }
        if (data.session) {
          onAuthenticated();
          onClose();
        } else {
          // Attempt immediate sign-in in case email confirmation is disabled
          const { data: fallbackData } =
            await supabase.auth.signInWithPassword({
              email: sanitized.email,
              password: sanitized.password,
            });
          if (fallbackData.session) {
            onAuthenticated();
            onClose();
          } else {
            setNotice(
              "Account created! Check your email to confirm your address, then sign in."
            );
          }
        }
      }
    } catch {
      setError("Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div className="glass-card relative w-full max-w-md rounded-2xl p-6 shadow-2xl">
        <button
          onClick={onClose}
          aria-label="Close authentication modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-500/15 hover:text-slate-200"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-2.5 py-1 text-xs font-medium text-indigo-400">
            <Sparkles className="h-3.5 w-3.5" />
            OrbitFlow Workspace
          </span>
          <h2 className="mt-3 text-xl font-semibold tracking-tight">
            {mode === "signin" ? "Sign in to your workspace" : "Create your account"}
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Sync your projects and tasks across devices with Supabase Auth.
          </p>
        </div>

        {!supabaseReady && (
          <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-300">
            Supabase environment keys are not configured. You can explore every
            feature right away in <strong>Instant Demo Mode</strong>.
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
            {error}
          </div>
        )}

        {notice && (
          <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
            {notice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Email address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full rounded-xl border border-slate-500/25 bg-slate-900/40 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-500/25 bg-slate-900/40 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-indigo-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-500 disabled:opacity-50"
          >
            {loading
              ? "Please wait..."
              : mode === "signin"
              ? "Sign In"
              : "Create Account"}
          </button>
        </form>

        <div className="my-4 flex items-center gap-3 text-xs text-slate-500">
          <div className="h-px flex-1 bg-slate-500/20" />
          <span>or</span>
          <div className="h-px flex-1 bg-slate-500/20" />
        </div>

        <button
          type="button"
          onClick={() => {
            onEnterDemo();
            onClose();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 py-2.5 text-sm font-medium text-cyan-300 transition hover:bg-cyan-500/20"
        >
          <Sparkles className="h-4 w-4" />
          Launch Instant Demo Mode
        </button>

        <p className="mt-4 text-center text-xs text-slate-400">
          {mode === "signin" ? "Need an account?" : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => {
              setMode(mode === "signin" ? "signup" : "signin");
              setError(null);
              setNotice(null);
            }}
            className="font-medium text-indigo-400 hover:underline"
          >
            {mode === "signin" ? "Sign up" : "Sign in"}
          </button>
        </p>
      </div>
    </div>
  );
}
