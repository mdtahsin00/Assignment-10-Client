"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { greenbasketApi } from "@/services/greenbasket.service";
import { formatCurrency } from "@/utils/format";

export default function CustomerDashboardPage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["customer-overview"],
    queryFn: async () => (await greenbasketApi.getCustomerOverview()).data,
  });

  if (isLoading) return <p className="text-sm text-slate-500">Loading your overview…</p>;
  if (isError || !data) {
    return (
      <p className="text-sm text-red-600">
        Could not load your overview: {error instanceof Error ? error.message : "unknown error"}
      </p>
    );
  }

  const cards = [
    { label: "Total Orders", value: data.totalOrders },
    { label: "Active Orders", value: data.pendingOrders },
    { label: "Delivered", value: data.completedOrders },
    { label: "Cancelled", value: data.cancelledOrders },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-emerald-950">My Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-slate-500">{c.label}</p>
            <p className="mt-2 text-2xl font-bold text-emerald-900">{c.value}</p>
          </div>
        ))}
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-emerald-950">Recent Orders</h2>
          <Link href="/dashboard/customer/orders" className="text-sm font-semibold text-emerald-800 hover:underline">
            View all
          </Link>
        </div>
        {data.recentOrders.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-emerald-200 bg-white p-8 text-center text-sm text-slate-600">
            No orders yet.{" "}
            <Link href="/shop" className="font-semibold text-emerald-800 hover:underline">
              Start shopping
            </Link>
          </p>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm">
            {data.recentOrders.map((o) => (
              <div key={o._id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3 text-sm last:border-0">
                <span className="font-semibold text-slate-900">{o.orderNumber}</span>
                <span className="capitalize text-slate-600">{o.orderStatus.replaceAll("_", " ")}</span>
                <span className="font-medium text-emerald-900">{formatCurrency(o.finalAmount)}</span>
                <span className="text-xs text-slate-400">{new Date(o.createdAt).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
