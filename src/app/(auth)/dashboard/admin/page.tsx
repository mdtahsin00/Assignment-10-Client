"use client";

import { useQuery } from "@tanstack/react-query";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { greenbasketApi } from "@/services/greenbasket.service";
import { formatCurrency } from "@/utils/format";

export default function AdminDashboardPage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["admin-overview"],
    queryFn: async () => (await greenbasketApi.getAdminOverview()).data,
  });

  if (isLoading) {
    return <div className="p-8 text-sm text-slate-500">Loading admin metrics...</div>;
  }

  if (isError || !data) {
    return (
      <div className="p-8 text-sm text-red-600">
        Could not load admin metrics: {error instanceof Error ? error.message : "unknown error"}.
        This page requires an admin account.
      </div>
    );
  }

  const cards = [
    { label: "Total Customers", value: data.totalCustomers },
    { label: "Store Managers", value: data.totalStoreManagers },
    { label: "Active Stores", value: data.totalStores },
    { label: "Total Products", value: data.totalProducts },
    { label: "Total Orders", value: data.totalOrders },
    { label: "Pending Orders", value: data.pendingOrders },
    { label: "Delivered Orders", value: data.deliveredOrders },
    { label: "Total Revenue", value: formatCurrency(data.totalRevenue) },
  ];

  const chartData = [
    { name: "Customers", value: data.totalCustomers },
    { name: "Managers", value: data.totalStoreManagers },
    { name: "Stores", value: data.totalStores },
    { name: "Products", value: data.totalProducts },
    { name: "Orders", value: data.totalOrders },
  ];

  return (
    <div className="space-y-8 p-6">
      <h1 className="text-2xl font-bold text-emerald-950">Admin Overview</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-slate-500">{c.label}</p>
            <p className="mt-2 text-2xl font-bold text-emerald-900">{c.value}</p>
          </div>
        ))}
      </div>
      <div className="h-72 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="value" fill="#166534" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}