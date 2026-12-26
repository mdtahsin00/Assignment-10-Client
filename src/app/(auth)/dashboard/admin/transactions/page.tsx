"use client";

import { useQuery } from "@tanstack/react-query";
import { greenbasketApi } from "@/services/greenbasket.service";
import { formatCurrency } from "@/utils/format";
import type { Transaction } from "@/types";

function refOf(value: Transaction["orderId"]): string {
  if (value && typeof value === "object") return value.orderNumber;
  return "—";
}
function customerOf(txn: Transaction): string {
  const c = txn.customerId;
  if (c && typeof c === "object") return `${c.name} (${c.email})`;
  return "—";
}

export default function AdminTransactionsPage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["admin-transactions"],
    queryFn: async () => (await greenbasketApi.getAdminTransactions()).data,
  });

  if (isLoading) return <p className="text-sm text-slate-500">Loading transactions…</p>;
  if (isError) {
    return (
      <p className="text-sm text-red-600">
        Could not load transactions: {error instanceof Error ? error.message : "unknown error"}
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-emerald-950">Transactions</h1>
      {!data?.length ? (
        <p className="rounded-2xl border border-dashed border-emerald-200 bg-white p-8 text-center text-sm text-slate-600">
          No transactions recorded yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-emerald-100 bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-100 bg-emerald-50/60 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Reference</th>
                <th className="px-5 py-3 font-semibold">Order</th>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Provider</th>
                <th className="px-5 py-3 font-semibold">Amount</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody>
              {data.map((t) => (
                <tr key={t._id} className="border-b border-slate-50 last:border-0">
                  <td className="px-5 py-3 font-mono text-xs text-slate-600">{t.transactionRef}</td>
                  <td className="px-5 py-3">{refOf(t.orderId)}</td>
                  <td className="px-5 py-3 text-slate-600">{customerOf(t)}</td>
                  <td className="px-5 py-3 capitalize">{t.provider === "cod" ? "Cash on Delivery" : "Stripe"}</td>
                  <td className="px-5 py-3 font-semibold text-emerald-900">{formatCurrency(t.amount)}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                        t.status === "succeeded"
                          ? "bg-emerald-50 text-emerald-800"
                          : t.status === "failed" || t.status === "cancelled"
                            ? "bg-red-50 text-red-700"
                            : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {t.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-500">
                    {new Date(t.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
