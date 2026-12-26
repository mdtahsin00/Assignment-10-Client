import Link from "next/link";
import { Leaf } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-emerald-100 bg-emerald-950 text-emerald-50">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 md:grid-cols-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2 font-bold">
            <Leaf className="h-5 w-5 text-emerald-400" />
            <span>GreenBasket</span>
          </div>
          <p className="text-sm text-emerald-200/80">
            Fresh local groceries delivered quickly from trusted neighborhood stores.
          </p>
        </div>
        <div>
          <h4 className="mb-3 font-semibold">Marketplace</h4>
          <ul className="space-y-2 text-sm text-emerald-200/80">
            <li><Link href="/shop">Shop All</Link></li>
            <li><Link href="/cart">My Cart</Link></li>
            <li><Link href="/checkout">Checkout</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 font-semibold">Account</h4>
          <ul className="space-y-2 text-sm text-emerald-200/80">
            <li><Link href="/login">Login</Link></li>
            <li><Link href="/register">Register</Link></li>
            <li><Link href="/dashboard/customer">Dashboard</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 font-semibold">Support</h4>
          <p className="text-sm text-emerald-200/80">support@greenbasket.local</p>
          <p className="mt-1 text-xs text-emerald-300/70">Open daily 7:00 AM – 10:00 PM</p>
        </div>
      </div>
    </footer>
  );
}