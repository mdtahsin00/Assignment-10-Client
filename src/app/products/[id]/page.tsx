"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, MapPin, Minus, Plus, ShoppingBag, Store as StoreIcon } from "lucide-react";
import { greenbasketApi } from "@/services/greenbasket.service";
import { useSession } from "@/lib/auth-client";
import { useCart } from "@/hooks/useCart";
import { formatCurrency } from "@/utils/format";
import { discountPercent, effectivePrice, hasDiscount, referenceName, referenceObject } from "@/utils/product";

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data: session, isPending: sessionPending } = useSession();
  const { addToCart, isAddingToCart } = useCart(Boolean(session?.user));
  const [quantity, setQuantity] = useState(1);

  const productPath = `/products/${id}`;

  // Product details are login-protected: send signed-out visitors to login first,
  // remembering this page so login can bring them straight back here.
  useEffect(() => {
    if (!sessionPending && !session?.user) {
      router.replace(`/login?next=${encodeURIComponent(productPath)}`);
    }
  }, [session, sessionPending, router, productPath]);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["product", id],
    queryFn: async () => (await greenbasketApi.getProductById(id)).data,
    enabled: Boolean(session?.user),
    retry: false,
  });

  if (sessionPending || !session?.user) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="h-96 animate-pulse rounded-3xl bg-emerald-100/60" />
        <p className="mt-4 text-center text-sm text-slate-500">Redirecting to login…</p>
      </div>
    );
  }

  if (isLoading) {
    return <div className="mx-auto h-96 max-w-5xl animate-pulse rounded-3xl bg-emerald-100/60 px-4 py-10" />;
  }

  if (isError || !data) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-emerald-950">Product not found</h1>
        <p className="mt-3 text-slate-600">
          {error instanceof Error ? error.message : "This product may have been removed."}
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-xl bg-emerald-800 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-900"
        >
          Back to shop
        </Link>
      </div>
    );
  }

  const discounted = hasDiscount(data);
  const percent = discountPercent(data);
  const effective = effectivePrice(data);
  const maxQty = Math.max(1, data.stock);
  const inStock = data.stock > 0;
  const categoryName = referenceName(data.categoryId);
  const store = referenceObject(data.storeId);
  const storeName = referenceName(data.storeId);

  function handleAdd() {
    if (!session?.user) {
      router.push(`/login?next=${encodeURIComponent(productPath)}`);
      return;
    }
    addToCart({ productId: data!._id, quantity });
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link href="/shop" className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-emerald-800 hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to shop
      </Link>
      <div className="grid gap-8 rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm md:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-emerald-50">
          {data.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={data.imageUrl} alt={data.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-emerald-700/60">Fresh Grocery</div>
          )}
          {percent !== null && (
            <span className="absolute left-3 top-3 rounded-full bg-red-600 px-2.5 py-1 text-xs font-bold text-white shadow-sm">
              -{percent}% OFF
            </span>
          )}
        </div>

        <div className="flex flex-col">
          {categoryName && (
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">{categoryName}</p>
          )}
          <h1 className="mt-2 text-3xl font-bold text-emerald-950">{data.name}</h1>
          <p className="mt-1 text-sm text-slate-500">Unit: {data.unit}</p>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            {data.description || "Freshly stocked by a local GreenBasket store."}
          </p>

          <div className="mt-5 space-y-1">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-sm text-slate-500">Price:</span>
              <span className="text-3xl font-bold text-emerald-900">{formatCurrency(effective)}</span>
              {discounted && (
                <span className="text-lg text-slate-400 line-through">{formatCurrency(data.price)}</span>
              )}
              {percent !== null && (
                <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-bold text-red-600">
                  Save {percent}%
                </span>
              )}
            </div>
            {discounted && (
              <p className="text-sm text-slate-600">
                Regular price: {formatCurrency(data.price)} · Discounted price:{" "}
                {formatCurrency(effective)} · You save {formatCurrency(data.price - effective)}
              </p>
            )}
          </div>

          <p className={`mt-3 inline-flex w-fit items-center rounded-full px-3 py-1 text-sm font-medium ${
            inStock ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"
          }`}>
            {inStock ? `In Stock (${data.stock} available)` : "Out of Stock"}
          </p>

          {(storeName || store?.address || store?.city) && (
            <div className="mt-5 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 text-sm text-slate-700">
              <p className="flex items-center gap-2 font-semibold text-emerald-950">
                <StoreIcon className="h-4 w-4 text-emerald-800" />
                {storeName ?? "GreenBasket Store"}
              </p>
              {(store?.address || store?.city) && (
                <p className="mt-1.5 flex items-start gap-2 text-slate-600">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <span>
                    {[store.address, store.city].filter(Boolean).join(", ")}
                  </span>
                </p>
              )}
              {typeof store?.deliveryFee === "number" && (
                <p className="mt-1 pl-6 text-slate-600">Delivery fee: {formatCurrency(store.deliveryFee)}</p>
              )}
            </div>
          )}

          <div className="mt-auto flex items-center gap-3 pt-8">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-2 py-1.5">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
                className="p-1 disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center text-sm font-semibold" aria-label="Quantity">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                disabled={quantity >= data.stock}
                aria-label="Increase quantity"
                className="p-1 disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <button
              onClick={handleAdd}
              disabled={!inStock || isAddingToCart}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-900 disabled:bg-slate-300"
            >
              <ShoppingBag className="h-4 w-4" />
              {isAddingToCart ? "Adding to Cart..." : inStock ? "Add to Cart" : "Out of Stock"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
