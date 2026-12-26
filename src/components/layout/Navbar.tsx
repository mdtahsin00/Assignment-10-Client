"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingCart, Leaf, LogOut, LayoutDashboard } from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import { useCart } from "@/hooks/useCart";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { greenbasketApi } from "@/services/greenbasket.service";
import { toast } from "sonner";
import { ProfileAvatar } from "@/components/ProfileAvatar";

export function Navbar() {
  const router = useRouter();
  const { data: session } = useSession();
  const isLoggedIn = Boolean(session?.user);
  const { totalItems } = useCart(isLoggedIn);

  const { data: me } = useQuery({
    queryKey: ["me"],
    queryFn: async () => (await greenbasketApi.getMe()).data,
    enabled: isLoggedIn,
  });

  const dashboardHref =
    me?.role === "admin"
      ? "/dashboard/admin"
      : me?.role === "store_manager"
        ? "/dashboard/manager"
        : "/dashboard/customer";

  const queryClient = useQueryClient();

  async function handleLogout() {
    await signOut();
    // Drop cached cart/me data so it can't leak into the next session.
    queryClient.clear();
    toast.success("Signed out");
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-100 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-bold text-emerald-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-800 text-white">
            <Leaf className="h-5 w-5" />
          </span>
          <span className="text-lg tracking-tight">GreenBasket</span>
        </Link>

        <div className="flex items-center gap-5 text-sm font-medium text-slate-700">
          <Link href="/" className="hover:text-emerald-800">Home</Link>
          <Link href="/shop" className="hover:text-emerald-800">Shop</Link>

          {!isLoggedIn ? (
            <>
              <Link href="/login" className="hover:text-emerald-800">Login</Link>
              <Link
                href="/register"
                className="rounded-xl bg-emerald-800 px-4 py-2 text-white hover:bg-emerald-900"
              >
                Register
              </Link>
            </>
          ) : (
            <>
              {/* Profile picture: prefer the fresh /users/me value, fall back to
                  the session (which already carries photoUrl right after sign-up). */}
              <Link href={dashboardHref} className="flex items-center gap-2 hover:text-emerald-800">
                <ProfileAvatar
                  name={me?.name ?? session?.user?.name}
                  photoUrl={me ? me.photoUrl : session?.user?.photoUrl}
                />
                <span className="hidden max-w-28 truncate lg:inline">
                  {me?.name ?? session?.user?.name}
                </span>
              </Link>
              <Link href={dashboardHref} className="flex items-center gap-1 hover:text-emerald-800">
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
              <Link
                href="/cart"
                className="relative flex items-center hover:text-emerald-800"
                aria-label={`My cart, ${totalItems} item${totalItems === 1 ? "" : "s"}`}
              >
                <ShoppingCart className="h-5 w-5" />
                <span
                  className={`absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-bold text-white ${
                    totalItems > 0 ? "bg-emerald-700" : "bg-slate-400"
                  }`}
                >
                  {totalItems}
                </span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs hover:bg-slate-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}