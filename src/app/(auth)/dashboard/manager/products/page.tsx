"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { greenbasketApi } from "@/services/greenbasket.service";
import { formatCurrency } from "@/utils/format";

const inputCls =
  "w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-600";

export default function ManagerProductsPage() {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    categoryId: "",
    name: "",
    description: "",
    imageUrl: "",
    unit: "1 kg",
    price: "",
    discountPrice: "",
    stock: "",
    isFeatured: false,
  });

  const { data: store } = useQuery({
    queryKey: ["manager-store"],
    queryFn: async () => (await greenbasketApi.getManagerStore()).data,
  });

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await greenbasketApi.getCategories()).data,
  });

  const { data: products, isLoading, isError, error } = useQuery({
    queryKey: ["manager-products", store?._id],
    queryFn: async () =>
      (await greenbasketApi.getProducts({ storeId: store!._id, limit: 50 })).data,
    enabled: Boolean(store?._id),
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["manager-products"] });
    qc.invalidateQueries({ queryKey: ["manager-overview"] });
    qc.invalidateQueries({ queryKey: ["products"] });
  };

  const create = useMutation({
    mutationFn: () =>
      greenbasketApi.createManagerProduct({
        categoryId: form.categoryId,
        name: form.name.trim(),
        description: form.description,
        imageUrl: form.imageUrl || undefined,
        unit: form.unit.trim(),
        price: Number(form.price),
        discountPrice: form.discountPrice === "" ? null : Number(form.discountPrice),
        stock: Number(form.stock),
        isFeatured: form.isFeatured,
      }),
    onSuccess: () => {
      toast.success("Product added to your store");
      setForm({
        categoryId: "",
        name: "",
        description: "",
        imageUrl: "",
        unit: "1 kg",
        price: "",
        discountPrice: "",
        stock: "",
        isFeatured: false,
      });
      invalidate();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => greenbasketApi.deleteManagerProduct(id),
    onSuccess: () => {
      toast.success("Product removed");
      invalidate();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const set = (key: keyof typeof form, value: string | boolean) =>
    setForm((f) => ({ ...f, [key]: value }));

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-emerald-950">Store Products</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          create.mutate();
        }}
        className="grid gap-3 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm sm:grid-cols-2"
      >
        <h2 className="font-bold text-emerald-950 sm:col-span-2">Add a product</h2>
        <select
          required
          value={form.categoryId}
          onChange={(e) => set("categoryId", e.target.value)}
          className={inputCls}
        >
          <option value="">Select category…</option>
          {(categories ?? []).map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
        <input required value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Product name" className={inputCls} />
        <input value={form.imageUrl} onChange={(e) => set("imageUrl", e.target.value)} placeholder="Image URL (optional)" className={inputCls} />
        <input required value={form.unit} onChange={(e) => set("unit", e.target.value)} placeholder="Unit (e.g. 1 kg, 500 g)" className={inputCls} />
        <input required type="number" min="0.01" step="0.01" value={form.price} onChange={(e) => set("price", e.target.value)} placeholder="Price" className={inputCls} />
        <input type="number" min="0" step="0.01" value={form.discountPrice} onChange={(e) => set("discountPrice", e.target.value)} placeholder="Discount price (optional)" className={inputCls} />
        <input required type="number" min="0" step="1" value={form.stock} onChange={(e) => set("stock", e.target.value)} placeholder="Stock quantity" className={inputCls} />
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={form.isFeatured} onChange={(e) => set("isFeatured", e.target.checked)} />
          Featured product
        </label>
        <input value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="Description (optional)" className={`${inputCls} sm:col-span-2`} />
        <button
          disabled={create.isPending}
          className="rounded-xl bg-emerald-800 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 disabled:bg-slate-300 sm:col-span-2"
        >
          {create.isPending ? "Adding…" : "Add Product"}
        </button>
      </form>

      {isLoading ? (
        <p className="text-sm text-slate-500">Loading your products…</p>
      ) : isError ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          Could not load products: {error instanceof Error ? error.message : "unknown error"}.
          If you have no store assigned yet, an admin must assign one first.
        </p>
      ) : !products?.length ? (
        <p className="rounded-2xl border border-dashed border-emerald-200 bg-white p-8 text-center text-sm text-slate-600">
          No products in your store yet — add your first one above.
        </p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm">
          {products.map((p) => (
            <div key={p._id} className="flex flex-wrap items-center gap-3 border-b border-slate-100 px-5 py-3 text-sm last:border-0">
              <div className="h-12 w-12 overflow-hidden rounded-lg bg-emerald-50">
                {p.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.imageUrl} alt={p.name} className="h-full w-full object-cover" />
                ) : null}
              </div>
              <div className="min-w-40 flex-1">
                <p className="font-semibold text-slate-900">{p.name}</p>
                <p className="text-xs text-slate-500">
                  {p.unit} · stock {p.stock}
                  {p.isFeatured ? " · featured" : ""}
                </p>
              </div>
              <span className="font-bold text-emerald-900">
                {formatCurrency(typeof p.discountPrice === "number" && p.discountPrice < p.price ? p.discountPrice : p.price)}
              </span>
              <button
                onClick={() => {
                  if (confirm(`Remove “${p.name}” from your store?`)) remove.mutate(p._id);
                }}
                disabled={remove.isPending}
                aria-label={`Remove ${p.name}`}
                className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-40"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
