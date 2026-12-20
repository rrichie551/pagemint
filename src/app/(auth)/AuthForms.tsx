"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { api } from "@/components/api";

function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : null;
}

function readSourceCookie(): Record<string, string> | undefined {
  const raw = document.cookie.split("; ").find((c) => c.startsWith("pm_src="))?.slice(7);
  if (!raw) return undefined;
  try {
    return JSON.parse(decodeURIComponent(raw));
  } catch {
    return undefined;
  }
}

function ErrorBox({ error }: { error: string | null }) {
  if (!error) return null;
  return <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>;
}

export function SignupForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const idea = sp.get("idea");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    try {
      await api("/api/auth/signup", {
        body: { name: String(f.get("name") ?? ""), email: String(f.get("email")), password: String(f.get("password")), ref: sp.get("ref"), source: readSourceCookie() },
      });
      const plan = sp.get("plan");
      if (plan) return router.push(`/app/billing?plan=${encodeURIComponent(plan)}`);
      const params = new URLSearchParams();
      for (const k of ["idea", "kind", "pageSize"]) if (sp.get(k)) params.set(k, sp.get(k)!);
      router.push(`/app/new${params.size ? `?${params}` : ""}`);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Create your free account</h1>
      <p className="mt-2 text-ink-soft">{idea ? "Your idea is saved. Sign up to see the outline." : "Get free credits to write your first ebook."}</p>
      {idea && <p className="mt-4 rounded-xl bg-mint-50 px-4 py-3 text-sm text-mint-900 ring-1 ring-mint-200">“{idea.slice(0, 160)}”</p>}
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label className="label" htmlFor="name">Your name <span className="font-normal text-ink-soft">(shown as the author)</span></label>
          <input className="input" id="name" name="name" autoComplete="name" maxLength={80} />
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input className="input" id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input className="input" id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
          <p className="mt-1 text-xs text-ink-soft">At least 8 characters.</p>
        </div>
        <ErrorBox error={error} />
        <button className="btn btn-primary w-full" disabled={busy}>{busy ? "Creating your account…" : "Create account"}</button>
        <p className="text-xs text-ink-soft">
          By signing up you agree to our <Link href="/terms" className="underline">Terms</Link> and <Link href="/privacy" className="underline">Privacy Policy</Link>.
        </p>
      </form>
      <p className="mt-8 text-sm text-ink-soft">
        Already have an account? <Link className="font-semibold text-mint-700" href={`/login${sp.size ? `?${sp}` : ""}`}>Log in</Link>
      </p>
    </div>
  );
}

export function LoginForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    try {
      await api("/api/auth/login", { body: { email: String(f.get("email")), password: String(f.get("password")) } });
      const plan = sp.get("plan");
      router.push(plan ? `/app/billing?plan=${encodeURIComponent(plan)}` : safeNext(sp.get("next")) ?? "/app");
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }
  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Welcome back</h1>
      <p className="mt-2 text-ink-soft">Log in to keep writing.</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input className="input" id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label className="label" htmlFor="password">Password</label>
            <Link href="/forgot-password" className="mb-1.5 text-sm text-mint-700">Forgot it?</Link>
          </div>
          <input className="input" id="password" name="password" type="password" autoComplete="current-password" required />
        </div>
        <ErrorBox error={error} />
        <button className="btn btn-primary w-full" disabled={busy}>{busy ? "Logging in…" : "Log in"}</button>
      </form>
      <p className="mt-8 text-sm text-ink-soft">
        New here? <Link className="font-semibold text-mint-700" href={`/signup${sp.size ? `?${sp}` : ""}`}>Create a free account</Link>
      </p>
    </div>
  );
}

export function ForgotForm() {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    try {
      await api("/api/auth/forgot", { body: { email: String(f.get("email")) } });
      setSent(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Reset your password</h1>
      {sent ? (
        <p className="mt-4 rounded-xl bg-mint-50 px-4 py-3 text-mint-900" role="status">If that email has an account, a reset link is on its way. It works for one hour.</p>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input className="input" id="email" name="email" type="email" autoComplete="email" required />
          </div>
          <ErrorBox error={error} />
          <button className="btn btn-primary w-full" disabled={busy}>{busy ? "Sending…" : "Send reset link"}</button>
        </form>
      )}
      <p className="mt-8 text-sm"><Link href="/login" className="font-semibold text-mint-700">Back to log in</Link></p>
    </div>
  );
}

export function ResetForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    try {
      await api("/api/auth/reset", { body: { token: sp.get("token") ?? "", password: String(f.get("password")) } });
      router.push("/app");
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }
  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Choose a new password</h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label className="label" htmlFor="password">New password</label>
          <input className="input" id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
        </div>
        <ErrorBox error={error} />
        <button className="btn btn-primary w-full" disabled={busy}>{busy ? "Saving…" : "Save and log in"}</button>
      </form>
    </div>
  );
}
