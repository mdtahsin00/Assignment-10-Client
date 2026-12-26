"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { greenbasketApi } from "@/services/greenbasket.service";
import { formatCurrency } from "@/utils/format";
import type { Order } from "@/types";

function storeName(order: Order): string {
  if (order.storeId && typeof order.storeId === "object") return order.storeId.name;
  return "Store";
}

function OrdersList() {
  const params = useSearchParams();
  const payment = params.get("payment");
  const qc = useQueryClient();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["orders"],
    queryFn: async () => (await greenbasketApi.getOrders()).data,
  });

  const cancel = useMutation({
    mutationFn: (id: string) => greenbasketApi.cancelOrder(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["orders"] });
      qc.invalidateQueries({ queryKey: ["customer-overview"] });
      toast.success("Order cancelled and stock restored.");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  if (isLoading) return <p className="text-sm text-slate-500">Loading your orders…</p>;
  if (isError) {
    return (
      <p className="text-sm text-red-600">
        Could not load orders: {error instanceof Error ? error.message : "unknown error"}
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-emerald-950">My Orders</h1>

      {payment === "success" && (
        <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          Payment completed — thank you! Your order status will update to “confirmed” shortly.
        </p>
      )}
      {payment === "cancelled" && (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Stripe checkout was cancelled. Your order is still pending payment — you can pay from
          the order below, or cancel it if you no longer want it.
        </p>
      )}

      {!data?.length ? (
        <p className="rounded-2xl border border-dashed border-emerald-200 bg-white p-8 text-center text-sm text-slate-600">
          You have no orders yet.
        </p>
      ) : (
        data.map((o) => {
          const canCancel = o.orderStatus !== "delivered" && o.orderStatus !== "cancelled";
          const canPay = o.paymentMethod === "stripe" && o.paymentStatus === "pending";
          return (
            <article key={o._id} className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-slate-900">{o.orderNumber}</p>
                  <p className="text-xs text-slate-500">
                    {storeName(o)} · {new Date(o.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <span className="rounded-full bg-emerald-50 px-3 py-1 capitalize text-emerald-800">
                    {o.orderStatus.replaceAll("_", " ")}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 capitalize text-slate-700">
                    {o.paymentStatus}
                  </span>
                </div>
              </div>

              <ul className="mt-4 space-y-1 text-sm text-slate-700">
                {o.items.map((i, idx) => (
                  <li key={idx} className="flex justify-between">
                    <span>
                      {i.name} <span className="text-slate-400">({i.unit}) × {i.quantity}</span>
                    </span>
                    <span>{formatCurrency(i.lineTotal)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-sm">
                <span className="text-slate-500">
                  Subtotal {formatCurrency(o.subtotal)}
                  {o.discount > 0 && <> · Discount −{formatCurrency(o.discount)}</>}
                  {" · "}Delivery {formatCurrency(o.deliveryCharge)}
                </span>
                <span className="text-base font-bold text-emerald-900">{formatCurrency(o.finalAmount)}</span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {o.paymentMethod === "cod" ? "Cash on Delivery" : "Stripe"} · {o.deliveryAddress}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {canPay && (
                  <button
                    onClick={async () => {
                      try {
                        const { checkoutUrl } = (await greenbasketApi.initStripe(o._id)).data;
                        window.location.href = checkoutUrl;
                      } catch (err) {
                        toast.error(err instanceof Error ? err.message : "Could not start payment");
                      }
                    }}
                    className="rounded-xl bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900"
                  >
                    Pay with Stripe
                  </button>
                )}
                {canCancel && (
                  <button
                    onClick={() => cancel.mutate(o._id)}
                    disabled={cancel.isPending}
                    className="rounded-xl border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    Cancel order
                  </button>
                )}
              </div>
            </article>
          );
        })
      )}
    </div>
  );
}

export default function CustomerOrdersPage() {
  return (
    <Suspense fallback={<p className="text-sm text-slate-500">Loading your orders…</p>}>
      <OrdersList />
    </Suspense>
  );
}
