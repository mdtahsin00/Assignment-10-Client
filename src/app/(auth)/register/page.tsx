"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { signUp } from "@/lib/auth-client";
import { toast } from "sonner";
import { ProfileAvatar } from "@/components/ProfileAvatar";

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  photoUrl: z.string().url().optional().or(z.literal("")),
  role: z.enum(["customer", "store_manager"]),
  password: z
    .string()
    .min(6, "At least 6 characters")
    .regex(/[A-Z]/, "Must include one uppercase letter")
    .regex(/[a-z]/, "Must include one lowercase letter"),
});
type RegisterValues = z.infer<typeof registerSchema>;

/** Only allow internal redirects — never bounce a freshly registered user off-site. */
function safeNext(raw: string | null): string {
  if (raw && raw.startsWith("/") && !raw.startsWith("//")) return raw;
  return "/";
}

function RegisterForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const params = useSearchParams();
  const nextUrl = safeNext(params.get("next"));

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: "customer" },
  });

  // Live preview of the profile picture while the photo URL is being entered.
  const watchedPhotoUrl = watch("photoUrl");
  const watchedName = watch("name");

  async function onSubmit(values: RegisterValues) {
    // `role` and `photoUrl` are server additionalFields — they MUST be sent
    // here. Previously only `image` was sent, so every account (including
    // "Store Manager" choices) was silently created as a customer.
    const res = await signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
      role: values.role,
      photoUrl: values.photoUrl || undefined,
    });
    if (res.error) {
      toast.error(res.error.message ?? "Registration failed");
      return;
    }
    queryClient.invalidateQueries({ queryKey: ["me"] });
    queryClient.invalidateQueries({ queryKey: ["cart"] });
    toast.success("Account created! Welcome to GreenBasket.");
    // If the visitor arrived via login with a return-to-product URL
    // (e.g. they were sent to login from a product details page), honour it.
    router.replace(
      nextUrl !== "/"
        ? nextUrl
        : values.role === "store_manager"
          ? "/dashboard/manager"
          : "/dashboard/customer",
    );
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4 rounded-3xl border border-emerald-100 bg-white p-8 shadow-sm"
      >
        <h1 className="text-2xl font-bold text-emerald-950">Create GreenBasket Account</h1>
        <input {...register("name")} placeholder="Full name" className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm" />
        {errors.name && <p className="text-xs text-red-600">{errors.name.message ?? "Name is required (min 2 characters)"}</p>}
        <input {...register("email")} placeholder="Email" className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm" />
        {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
        <div className="flex items-center gap-3">
          <ProfileAvatar name={watchedName} photoUrl={watchedPhotoUrl || undefined} className="h-12 w-12" textClassName="text-base" />
          <input {...register("photoUrl")} placeholder="Photo URL (optional) — shown as your profile picture" className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm" />
        </div>
        {errors.photoUrl && <p className="text-xs text-red-600">Enter a valid image URL, or leave it blank</p>}
        <select {...register("role")} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm">
          <option value="customer">Customer</option>
          <option value="store_manager">Store Manager</option>
        </select>
        <input {...register("password")} type="password" placeholder="Password" className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm" />
        {errors.password && <p className="text-xs text-red-600">{errors.password.message}</p>}
        <button disabled={isSubmitting} className="w-full rounded-xl bg-emerald-800 py-3 text-sm font-semibold text-white">
          {isSubmitting ? "Creating..." : "Register"}
        </button>
        <p className="text-center text-sm text-slate-600">
          Already registered?{" "}
          <Link
            href={`/login?next=${encodeURIComponent(nextUrl)}`}
            className="font-semibold text-emerald-800"
          >
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}

// useSearchParams() requires a Suspense boundary, otherwise the production
// build fails on this page.
export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm text-slate-500">Loading…</div>}>
      <RegisterForm />
    </Suspense>
  );
}
