"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

function ResetForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || password.length < 6) return;
    setBusy(true);
    const res = await authClient.resetPassword({ newPassword: password, token });
    setBusy(false);
    if (res.error) {
      toast.error(res.error.message ?? "This reset link is invalid or has expired.");
      return;
    }
    toast.success("Password updated — please sign in.");
    router.push("/login");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <form
        onSubmit={onSubmit}
        className="space-y-5 rounded-3xl border border-emerald-100 bg-white p-8 shadow-sm"
      >
        <h1 className="text-2xl font-bold text-emerald-950">Choose a new password</h1>
        {!token && (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            This page needs a reset token. Open the link from your reset email.
          </p>
        )}
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="New password (min 6 characters)"
          className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-600"
        />
        <button
          disabled={busy || !token}
          className="w-full rounded-xl bg-emerald-800 py-3 text-sm font-semibold text-white hover:bg-emerald-900 disabled:bg-slate-300"
        >
          {busy ? "Updating…" : "Reset password"}
        </button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm text-slate-500">Loading…</div>}>
      <ResetForm />
    </Suspense>
  );
}
