import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="text-6xl font-bold text-emerald-900">404</h1>
      <p className="mt-3 text-slate-600">We couldn&apos;t find the page you were looking for.</p>
      <Link
        href="/"
        className="mt-6 inline-block rounded-xl bg-emerald-800 px-6 py-3 text-sm font-semibold text-white"
      >
        Back to Home
      </Link>
    </div>
  );
}