"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { greenbasketApi } from "@/services/greenbasket.service";
import { ProductCard } from "@/components/shop/ProductCard";
import { useSession } from "@/lib/auth-client";
import { useCart } from "@/hooks/useCart";

export default function ShopPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { addToCart, addingProductId } = useCart(Boolean(session?.user));
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  // Don't hit the API on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await greenbasketApi.getCategories()).data,
  });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["products", debouncedSearch, categoryId, sort, page],
    queryFn: () =>
      greenbasketApi.getProducts({
        q: debouncedSearch,
        categoryId: categoryId || undefined,
        sort,
        page,
        limit: 12,
      }),
  });

  const totalPages = data?.meta?.totalPages ?? 1;
  const hasActiveFilters = Boolean(debouncedSearch || categoryId || search);

  function clearFilters() {
    setSearch("");
    setDebouncedSearch("");
    setCategoryId("");
    setSort("newest");
    setPage(1);
  }

  function handleAdd(productId: string) {
    if (!session?.user) {
      router.push(`/login?next=${encodeURIComponent(`/products/${productId}`)}`);
      return;
    }
    addToCart({ productId, quantity: 1 });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-emerald-950">Shop Fresh Groceries</h1>
          <p className="mt-1 text-sm text-slate-500">
            {data?.meta
              ? `${data.meta.total} available product${data.meta.total === 1 ? "" : "s"}`
              : "Fresh picks from local GreenBasket stores"}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <label className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search products..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-sm outline-none focus:border-emerald-600 sm:w-56"
            />
          </label>
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            aria-label="Sort products"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Category filter */}
      <div className="mb-8 flex gap-2 overflow-x-auto pb-2" aria-label="Filter by category">
        <button
          onClick={() => {
            setCategoryId("");
            setPage(1);
          }}
          aria-pressed={categoryId === ""}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
            categoryId === ""
              ? "bg-emerald-800 text-white"
              : "border border-emerald-200 bg-white text-emerald-900 hover:bg-emerald-50"
          }`}
        >
          All Categories
        </button>
        {categories.map((category) => (
          <button
            key={category._id}
            onClick={() => {
              setCategoryId(category._id);
              setPage(1);
            }}
            aria-pressed={categoryId === category._id}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
              categoryId === category._id
                ? "bg-emerald-800 text-white"
                : "border border-emerald-200 bg-white text-emerald-900 hover:bg-emerald-50"
            }`}
          >
            {category.name}
          </button>
        ))}
      </div>

      {isError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-12 text-center">
          <p className="font-semibold text-red-800">Could not load products</p>
          <p className="mt-1 text-sm text-red-600">
            {error instanceof Error ? error.message : "The server may be down."}
          </p>
          <button
            onClick={() => refetch()}
            className="mt-4 rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900"
          >
            Try again
          </button>
        </div>
      ) : isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-80 animate-pulse rounded-2xl bg-emerald-100/60" />
          ))}
        </div>
      ) : !data?.data.length ? (
        <div className="rounded-2xl border border-dashed border-emerald-200 bg-white p-12 text-center text-slate-600">
          <p>No products found matching your filters.</p>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="mt-4 rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {data.data.map((p) => (
              <ProductCard key={p._id} product={p} onAdd={handleAdd} isAdding={addingProductId === p._id} />
            ))}
          </div>
          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-sm text-slate-600">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
