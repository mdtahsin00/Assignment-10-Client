"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { useCart } from "@/hooks/useCart";
import { formatCurrency } from "@/utils/format";

function effectivePrice(price: number, discountPrice?: number | null): number {
  return typeof discountPrice === "number" && discountPrice < price ? discountPrice : price;
}

export default function CartPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const { cart, isLoading, isError, removeFromCart, increaseQuantity } = useCart(
    Boolean(session?.user)
  );

  if (isPending || (session?.user && isLoading)) {
    return <div className="p-16 text-center text-sm text-slate-500">Loading your cart…</div>;
  }

  if (!session?.user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-emerald-950">Your cart awaits</h1>
        <p className="mt-3 text-slate-600">Sign in to see the items in your GreenBasket.</p>
        <button
          onClick={() => router.push("/login?next=/cart")}
          className="mt-6 rounded-xl bg-emerald-800 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-900"
        >
          Sign in
        </button>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-emerald-950">Could not load your cart</h1>
        <p className="mt-3 text-slate-600">
          The server may be down. Check that the API is running, then reload this page.
        </p>
      </div>
    );
  }

  const items = cart?.items ?? [];
  const subtotal = items.reduce(
    (sum, i) => sum + effectivePrice(i.productId.price, i.productId.discountPrice) * i.quantity,
    0
  );

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <ShoppingBag className="mx-auto h-10 w-10 text-emerald-700" />
        <h1 className="mt-4 text-2xl font-bold text-emerald-950">Your cart is empty</h1>
        <p className="mt-3 text-slate-600">Add some fresh groceries to get started.</p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-xl bg-emerald-800 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-900"
        >
          Browse the shop
        </Link>
      </div>
    );
  }

  const multiStore = new Set(items.map((i) => String(i.storeId?._id ?? i.storeId))).size > 1;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="mb-6 text-3xl font-bold text-emerald-950">Your Cart</h1>
      {multiStore && (
        <p className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Your cart contains items from more than one store. Checkout currently supports one
          store per order — please remove items from other stores first.
        </p>
      )}
      <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm">
        {items.map((item) => {
          const p = item.productId;
          const price = effectivePrice(p.price, p.discountPrice);
          return (
            <div
              key={p._id}
              className="flex flex-wrap items-center gap-4 border-b border-slate-100 px-5 py-4 last:border-0"
            >
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-emerald-50">
                {p.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.imageUrl} alt={p.name} className="h-full w-full object-cover" />
                ) : null}
              </div>
              <div className="min-w-40 flex-1">
                <Link href={`/products/${p._id}`} className="font-semibold text-slate-900 hover:text-emerald-800">
                  {p.name}
                </Link>
                <p className="text-xs text-slate-500">
                  {p.unit} · {item.storeId?.name ?? "Store"}
                </p>
                <p className="mt-1 text-sm font-bold text-emerald-900">
                  {formatCurrency(price * item.quantity)}
                  <span className="ml-2 text-xs font-normal text-slate-400">
                    {formatCurrency(price)} each
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => removeFromCart(p._id)}
                  disabled={item.quantity <= 1}
                  aria-label="Decrease quantity"
                  className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-50 disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                <button
                  onClick={() => increaseQuantity(p._id)}
                  disabled={item.quantity >= p.stock}
                  aria-label="Increase quantity"
                  className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-50 disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                onClick={() => removeFromCart(p._id)}
                aria-label={`Remove ${p.name}`}
                className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
        <div>
          <p className="text-sm text-slate-500">Subtotal (delivery fee calculated at checkout)</p>
          <p className="text-2xl font-bold text-emerald-900">{formatCurrency(subtotal)}</p>
        </div>
        <Link
          href="/checkout"
          className={`rounded-xl px-6 py-3 text-sm font-semibold text-white ${
            multiStore ? "pointer-events-none bg-slate-300" : "bg-emerald-800 hover:bg-emerald-900"
          }`}
        >
          Proceed to Checkout
        </Link>
      </div>
    </div>
  );
}
