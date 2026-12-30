import type { ApiEnvelope } from "@/types";

const API_BASE =
  typeof window !== "undefined"
    ? "/api"
    : (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api");

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiEnvelope<T>> {
  const isFormData = options.body instanceof FormData;
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(options.headers ?? {}),
    },
  });

  const payload = (await res.json().catch(() => ({}))) as ApiEnvelope<T> & {
    message?: string;
  };

  if (!res.ok || payload.success === false) {
    throw new Error(
      payload.message ?? res.statusText ?? `Request failed (${res.status})`
    );
  }
  return payload;
}