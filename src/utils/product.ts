import type { Category, Product, Store } from "@/types";

/** Populated references arrive as objects; unpopulated ones as id strings. */
export function referenceName(value: Category | Store | string | undefined): string | undefined {
  if (value && typeof value === "object") return value.name;
  return undefined;
}

export function referenceObject<T extends Category | Store>(
  value: T | string | undefined,
): T | undefined {
  return value && typeof value === "object" ? value : undefined;
}

export function hasDiscount(product: Pick<Product, "price" | "discountPrice">): boolean {
  return typeof product.discountPrice === "number" && product.discountPrice < product.price;
}

export function effectivePrice(product: Pick<Product, "price" | "discountPrice">): number {
  return hasDiscount(product) ? (product.discountPrice as number) : product.price;
}

export function discountPercent(product: Pick<Product, "price" | "discountPrice">): number | null {
  if (!hasDiscount(product) || product.price <= 0) return null;
  return Math.round(((product.price - effectivePrice(product)) / product.price) * 100);
}
