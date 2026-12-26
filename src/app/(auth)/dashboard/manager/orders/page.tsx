"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { greenbasketApi } from "@/services/greenbasket.service";
import { formatCurrency } from "@/utils/format";
import type { Order } from "@/types";

const STATUSES: Order["orderStatus"][] = [
  "pending",
  "confirmed",
  "packed",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

export default function ManagerOrdersPage() {
  const qc = useQueryClient();
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["manager-orders"],
    queryFn: async () => (await greenbasketApi.getManagerOrders()).data,
  });

  const update = useMutation({
    mutationFn: ({ id, orderStatus }: { id: string; orderStatus: Order["orderStatus"] }) =>
      greenbasketApi.updateManagerOrderStatus(id, orderStatus),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["manager-orders"] });
      qc.invalidateQueries({ queryKey: ["manager-overview"] });
      toast.success("Order status updated");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  if (isLoading) return <p className="text-sm text-slate-500">Loading store orders…</p>;
  if (isError) {
    return (
      <p className="text-sm text-red-600">
        Could not load store orders: {error instanceof Error ? error.message : "unknown error"}
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-emerald-950">Store Orders</h1>
      {!data?.length ? (
        <p className="rounded-2xl border border-dashed border-emerald-200 bg-white p-8 text-center text-sm text-slate-600">
          No orders for your store yet.
        </p>
      ) : (
        data.map((o) => (
          <article key={o._id} className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-bold text-slate-900">{o.orderNumber}</p>
                <p className="text-xs text-slate-500">
                  {o.customerName} · {o.contactNumber} · {new Date(o.createdAt).toLocaleString()}
                </p>
                <p className="text-xs text-slate-400">{o.deliveryAddress}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-700">
                  {o.paymentStatus} · {o.paymentMethod}
                </span>
                <select
                  value={o.orderStatus}
                  disabled={update.isPending || o.orderStatus === "cancelled"}
                  onChange={(e) =>
                    update.mutate({ id: o._id, orderStatus: e.target.value as Order["orderStatus"] })
                  }
                  className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-medium capitalize"
                  aria-label="Update order status"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <ul className="mt-3 space-y-1 text-sm text-slate-700">
              {o.items.map((i, idx) => (
                <li key={idx} className="flex justify-between">
                  <span>
                    {i.name} <span className="text-slate-400">× {i.quantity}</span>
                  </span>
                  <span>{formatCurrency(i.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-right text-sm font-bold text-emerald-900">
              {formatCurrency(o.finalAmount)}
            </p>
          </article>
        ))
      )}
    </div>
  );
}
