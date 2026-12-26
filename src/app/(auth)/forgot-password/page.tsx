"use client";

import { useState } from "react";
import Link from "next/link";
import { requestPasswordReset } from "@/lib/auth-client";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || busy) return;
    setBusy(true);
    const res = await requestPasswordReset({
      email: email.trim(),
      redirectTo: "/reset-password",
    });
    setBusy(false);
    if (res.error) {
      toast.error(res.error.message ?? "Could not send a reset link. Please try again.");
      return;
    }
    setSent(true);
    toast.success("If an account exists for that email, a reset link is on its way.");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <form
        onSubmit={onSubmit}
        className="space-y-5 rounded-3xl border border-emerald-100 bg-white p-8 shadow-sm"
      >
        <h1 className="text-2xl font-bold text-emerald-950">Reset your password</h1>
        <p className="text-sm text-slate-600">
          Enter your account email and we&apos;ll send you a link to choose a new password.
        </p>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-600"
        />
        <button
          disabled={busy}
          className="w-full rounded-xl bg-emerald-800 py-3 text-sm font-semibold text-white hover:bg-emerald-900 disabled:bg-slate-300"
        >
          {busy ? "Sending…" : "Send reset link"}
        </button>
        {sent && (
          <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            Check your inbox for the reset link. It expires after a short time — if it
            doesn&apos;t arrive, check spam or request it again.
          </p>
        )}
        <p className="text-center text-sm text-slate-600">
          Remembered it?{" "}
          <Link href="/login" className="font-semibold text-emerald-800 hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
