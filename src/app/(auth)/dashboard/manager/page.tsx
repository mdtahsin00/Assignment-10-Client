"use client";

import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { greenbasketApi } from "@/services/greenbasket.service";
import { formatCurrency } from "@/utils/format";

export default function ManagerDashboardPage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["manager-overview"],
    queryFn: async () => (await greenbasketApi.getManagerOverview()).data,
  });

  const { data: store } = useQuery({
    queryKey: ["manager-store"],
    queryFn: async () => (await greenbasketApi.getManagerStore()).data,
  });

  if (isLoading) return <p className="text-sm text-slate-500">Loading store metrics…</p>;
  if (isError || !data) {
    return (
      <p className="text-sm text-red-600">
        Could not load your store overview: {error instanceof Error ? error.message : "unknown error"}
        <span className="mt-1 block text-slate-500">
          Store-manager accounts need a store assigned by an admin before this page works.
        </span>
      </p>
    );
  }

  const cards = [
    { label: "Products in Store", value: data.productsCount },
    { label: "Low Stock (≤ 5)", value: data.lowStockCount },
    {
      label: "Paid Revenue",
      value: formatCurrency(data.orderBreakdown.reduce((s, b) => s + b.revenue, 0)),
    },
    { label: "Total Orders", value: data.orderBreakdown.reduce((s, b) => s + b.count, 0) },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-emerald-950">Store Overview</h1>
        {store && (
          <p className="mt-1 text-sm text-slate-500">
            {store.name} · {store.city} · delivery fee {formatCurrency(store.deliveryFee)}
          </p>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-slate-500">{c.label}</p>
            <p className="mt-2 text-2xl font-bold text-emerald-900">{c.value}</p>
          </div>
        ))}
      </div>
      <div className="h-72 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
        {data.orderBreakdown.length === 0 ? (
          <p className="text-sm text-slate-500">No orders for this store yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data.orderBreakdown.map((b) => ({
                name: String(b._id).replaceAll("_", " "),
                orders: b.count,
                revenue: b.revenue,
              }))}
            >
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="orders" fill="#166534" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
