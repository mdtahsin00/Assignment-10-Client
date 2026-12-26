"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { useCart } from "@/hooks/useCart";
import { greenbasketApi } from "@/services/greenbasket.service";
import { formatCurrency } from "@/utils/format";

const checkoutSchema = z.object({
  customerName: z.string().min(2, "Please enter your full name"),
  contactNumber: z.string().min(6, "Please enter a contact number"),
  deliveryAddress: z.string().min(5, "Please enter a delivery address"),
  paymentMethod: z.enum(["cod", "stripe"]),
});
type CheckoutValues = z.infer<typeof checkoutSchema>;

function effectivePrice(price: number, discountPrice?: number | null): number {
  return typeof discountPrice === "number" && discountPrice < price ? discountPrice : price;
}

export default function CheckoutPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const { data: session, isPending } = useSession();
  const { cart, isLoading } = useCart(Boolean(session?.user));
  // One idempotency key per checkout attempt-session: generated once so a
  // retried submit / double-click cannot create a duplicate order or
  // double-decrement stock (the server also de-dupes on this key).
  const idempotencyKey = useRef(
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `order-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
  const [placing, setPlacing] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { paymentMethod: "cod" },
  });

  const items = cart?.items ?? [];
  const subtotal = items.reduce(
    (sum, i) => sum + effectivePrice(i.productId.price, i.productId.discountPrice) * i.quantity,
    0
  );

  async function onSubmit(values: CheckoutValues) {
    if (placing) return;
    setPlacing(true);
    try {
      const order = (await greenbasketApi.placeOrder({ ...values, idempotencyKey: idempotencyKey.current })).data;
      qc.invalidateQueries({ queryKey: ["cart"] });

      if (values.paymentMethod === "stripe") {
        const { checkoutUrl } = (await greenbasketApi.initStripe(order._id)).data;
        toast.success("Redirecting to secure Stripe checkout…");
        window.location.href = checkoutUrl;
        return;
      }

      toast.success(`Order ${order.orderNumber} placed!`);
      router.push("/dashboard/customer/orders");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not place your order");
    } finally {
      setPlacing(false);
    }
  }

  if (isPending || (session?.user && isLoading)) {
    return <div className="p-16 text-center text-sm text-slate-500">Loading checkout…</div>;
  }

  if (!session?.user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-emerald-950">Sign in to check out</h1>
        <button
          onClick={() => router.push("/login?next=/checkout")}
          className="mt-6 rounded-xl bg-emerald-800 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-900"
        >
          Sign in
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-emerald-950">Your cart is empty</h1>
        <p className="mt-3 text-slate-600">Add something fresh before checking out.</p>
      </div>
    );
  }

  const inputCls =
    "w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-600";

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_380px]">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5 rounded-3xl border border-emerald-100 bg-white p-8 shadow-sm"
      >
        <h1 className="text-2xl font-bold text-emerald-950">Checkout</h1>
        <div>
          <label className="mb-1 block text-sm font-medium">Full name</label>
          <input {...register("customerName")} className={inputCls} placeholder="Your name" />
          {errors.customerName && <p className="mt-1 text-xs text-red-600">{errors.customerName.message}</p>}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Contact number</label>
          <input {...register("contactNumber")} className={inputCls} placeholder="Phone number" />
          {errors.contactNumber && <p className="mt-1 text-xs text-red-600">{errors.contactNumber.message}</p>}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Delivery address</label>
          <textarea {...register("deliveryAddress")} rows={3} className={inputCls} placeholder="Street, area, city…" />
          {errors.deliveryAddress && <p className="mt-1 text-xs text-red-600">{errors.deliveryAddress.message}</p>}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Payment method</label>
          <div className="grid gap-2 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm">
              <input type="radio" value="cod" {...register("paymentMethod")} />
              Cash on Delivery
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm">
              <input type="radio" value="stripe" {...register("paymentMethod")} />
              Card (Stripe)
            </label>
          </div>
        </div>
        <button
          disabled={placing}
          className="w-full rounded-xl bg-emerald-800 py-3 text-sm font-semibold text-white hover:bg-emerald-900 disabled:bg-slate-300"
        >
          {placing ? "Placing order…" : "Place Order"}
        </button>
      </form>

      <aside className="h-fit rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
        <h2 className="mb-4 font-bold text-emerald-950">Order Summary</h2>
        <ul className="space-y-2 text-sm text-slate-700">
          {items.map((i) => (
            <li key={i.productId._id} className="flex justify-between gap-3">
              <span>
                {i.productId.name} <span className="text-slate-400">× {i.quantity}</span>
              </span>
              <span className="font-medium">
                {formatCurrency(
                  effectivePrice(i.productId.price, i.productId.discountPrice) * i.quantity
                )}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-1 border-t border-slate-100 pt-4 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Subtotal</span>
            <span className="font-semibold">{formatCurrency(subtotal)}</span>
          </div>
          <p className="text-xs text-slate-400">
            The store&apos;s delivery fee is added to the final total when your order is placed.
          </p>
        </div>
      </aside>
    </div>
  );
}
