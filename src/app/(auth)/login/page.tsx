"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { signIn } from "@/lib/auth-client";
import { greenbasketApi } from "@/services/greenbasket.service";
import { toast } from "sonner";

const loginSchema = z.object({
  email: z.string().email("Valid email required"),
  password: z.string().min(6, "Minimum 6 characters"),
});
type LoginValues = z.infer<typeof loginSchema>;

/** Only allow internal redirects — never bounce a freshly logged-in user off-site. */
function safeNext(raw: string | null): string | null {
  if (raw && raw.startsWith("/") && !raw.startsWith("//")) return raw;
  return null;
}

function dashboardForRole(role?: string): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "store_manager") return "/dashboard/manager";
  return "/dashboard/customer";
}

function LoginForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const params = useSearchParams();
  const explicitNext = safeNext(params.get("next"));
  const registerNext = explicitNext ?? "/";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginValues) {
    const res = await signIn.email(values);
    if (res.error) {
      toast.error(res.error.message ?? "Invalid credentials");
      return;
    }

    let role = (res.data?.user as { role?: string } | undefined)?.role;
    try {
      const me = (await greenbasketApi.getMe()).data;
      role = me.role ?? role;
      queryClient.setQueryData(["me"], me);
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    } catch (err) {
      toast.error(
        err instanceof Error
          ? `Signed in, but session could not be loaded: ${err.message}`
          : "Signed in, but session could not be loaded. Please try again."
      );
      return;
    }

    toast.success("Welcome back!");
    const target = explicitNext && explicitNext !== "/" ? explicitNext : dashboardForRole(role);
    router.replace(target);
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5 rounded-3xl border border-emerald-100 bg-white p-8 shadow-sm"
      >
        <h1 className="text-2xl font-bold text-emerald-950">Sign in to GreenBasket</h1>
        <div>
          <label className="mb-1 block text-sm font-medium">Email</label>
          <input
            type="email"
            {...register("email")}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-600"
          />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Password</label>
          <input
            type="password"
            {...register("password")}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-600"
          />
          {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
        </div>
        <button
          disabled={isSubmitting}
          className="w-full rounded-xl bg-emerald-800 py-3 text-sm font-semibold text-white hover:bg-emerald-900"
        >
          {isSubmitting ? "Signing in..." : "Login"}
        </button>
        <div className="flex items-center justify-between text-sm text-slate-600">
          <Link href="/forgot-password" className="font-semibold text-emerald-800 hover:underline">
            Forgot password?
          </Link>
          <span>
            New here?{" "}
            <Link
              href={`/register?next=${encodeURIComponent(registerNext)}`}
              className="font-semibold text-emerald-800 hover:underline"
            >
              Create an account
            </Link>
          </span>
        </div>
      </form>
    </div>
  );
}

// useSearchParams() requires a Suspense boundary, otherwise the production
// build fails on this page.
export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm text-slate-500">Loading…</div>}>
      <LoginForm />
    </Suspense>
  );
}
