"use client";

import Link from "next/link";
import { Eye, ShoppingBag } from "lucide-react";
import type { Product } from "@/types";
import { formatCurrency } from "@/utils/format";
import { discountPercent, effectivePrice, hasDiscount, referenceName } from "@/utils/product";

interface Props {
  product: Product;
  onAdd: (productId: string) => void;
  isAdding?: boolean;
}

export function ProductCard({ product, onAdd, isAdding = false }: Props) {
  const discounted = hasDiscount(product);
  const percent = discountPercent(product);
  const categoryName = referenceName(product.categoryId);
  const inStock = product.stock > 0;
  const detailsHref = `/products/${product._id}`;

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm transition hover:shadow-md">
      <Link href={detailsHref} className="relative block aspect-[4/3] bg-emerald-50">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-emerald-700/60">
            Fresh Grocery
          </div>
        )}
        {percent !== null && (
          <span className="absolute left-3 top-3 rounded-full bg-red-600 px-2.5 py-1 text-xs font-bold text-white shadow-sm">
            -{percent}%
          </span>
        )}
        <span
          className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm ${
            inStock ? "bg-emerald-700 text-white" : "bg-slate-800 text-white"
          }`}
        >
          {inStock ? "In Stock" : "Out of Stock"}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        {categoryName && (
          <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            {categoryName}
          </span>
        )}
        <Link
          href={detailsHref}
          className="mt-1 font-semibold leading-snug text-slate-900 hover:text-emerald-800 line-clamp-2"
        >
          {product.name}
        </Link>
        <span className="mt-1 text-sm text-slate-500">{product.unit}</span>

        <div className="mt-3 flex flex-wrap items-baseline gap-2">
          <span className="text-lg font-bold text-emerald-900">
            {formatCurrency(effectivePrice(product))}
          </span>
          {discounted && (
            <span className="text-sm text-slate-400 line-through">
              {formatCurrency(product.price)}
            </span>
          )}
          {percent !== null && (
            <span className="text-xs font-semibold text-red-600">Save {percent}%</span>
          )}
        </div>
        <p className={`mt-1 text-xs ${inStock ? "text-slate-500" : "font-medium text-red-600"}`}>
          {inStock ? `${product.stock} available` : "Currently unavailable"}
        </p>

        <div className="mt-auto flex gap-2 pt-4">
          <Link
            href={detailsHref}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-800 px-3 py-2.5 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-50"
          >
            <Eye className="h-4 w-4" />
            View Details
          </Link>
          <button
            onClick={() => onAdd(product._id)}
            disabled={!inStock || isAdding}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-800 px-3 py-2.5 text-xs font-semibold text-white hover:bg-emerald-900 disabled:bg-slate-300"
          >
            <ShoppingBag className="h-4 w-4" />
            {isAdding ? "Adding..." : inStock ? "Add to Cart" : "Out of Stock"}
          </button>
        </div>
      </div>
    </div>
  );
}
