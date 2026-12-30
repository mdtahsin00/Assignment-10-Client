"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/lib/auth-client";
import { greenbasketApi } from "@/services/greenbasket.service";
import { ProfileAvatar } from "@/components/ProfileAvatar";

const LINKS: Record<string, Array<{ href: string; label: string }>> = {
  customer: [
    { href: "/dashboard/customer", label: "Overview" },
    { href: "/dashboard/customer/orders", label: "My Orders" },
    { href: "/dashboard/customer/profile", label: "Profile" },
  ],
  store_manager: [
    { href: "/dashboard/manager", label: "Overview" },
    { href: "/dashboard/manager/products", label: "Products" },
    { href: "/dashboard/manager/orders", label: "Store Orders" },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview" },
    { href: "/dashboard/admin/managers", label: "Managers" },
    { href: "/dashboard/admin/transactions", label: "Transactions" },
  ],
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending, isRefetching } = useSession();
  const isLoggedIn = Boolean(session?.user);

  const { data: me, isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: async () => (await greenbasketApi.getMe()).data,
    enabled: isLoggedIn,
  });

  useEffect(() => {
    if (!isPending && !isRefetching && !isLoggedIn) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [isPending, isRefetching, isLoggedIn, pathname, router]);

  if (isPending || (isRefetching && !isLoggedIn) || (isLoggedIn && isLoading)) {
    return <div className="p-16 text-center text-sm text-slate-500">Loading your dashboard…</div>;
  }

  if (!isLoggedIn) return null;

  const links = LINKS[me?.role ?? "customer"] ?? LINKS.customer;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row">
      <aside className="h-fit shrink-0 rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm md:w-56">
        <p className="px-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
          {me?.role === "admin" ? "Admin" : me?.role === "store_manager" ? "Store Manager" : "Customer"}
        </p>
        <div className="flex items-center gap-2.5 px-2 pb-3 pt-1">
          <ProfileAvatar name={me?.name} photoUrl={me?.photoUrl} className="h-10 w-10" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-emerald-950">{me?.name}</p>
            <p className="truncate text-xs font-normal text-slate-500">{me?.email}</p>
          </div>
        </div>
        <nav className="space-y-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`block rounded-xl px-3 py-2 text-sm font-medium ${
                pathname === l.href
                  ? "bg-emerald-800 text-white"
                  : "text-slate-700 hover:bg-emerald-50"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </aside>
      <section className="min-w-0 flex-1">{children}</section>
    </div>
  );
}
