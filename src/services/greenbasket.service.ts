import { apiFetch } from "@/lib/api";
import type {
  Cart,
  Category,
  Order,
  Product,
  Store,
  Transaction,
  UserProfile,
} from "@/types";

export const greenbasketApi = {
  getMe: () => apiFetch<UserProfile>("/users/me"),
  updateMe: (body: Partial<Pick<UserProfile, "name" | "photoUrl" | "phone" | "address">>) =>
    apiFetch<UserProfile>("/users/me", { method: "PATCH", body: JSON.stringify(body) }),

  getCategories: () => apiFetch<Category[]>("/categories"),
  getStores: () => apiFetch<Store[]>("/stores"),

  getProducts: (params: Record<string, string | number | boolean | undefined> = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "") query.set(k, String(v));
    });
    return apiFetch<Product[]>(`/products?${query.toString()}`);
  },
  getProductById: (id: string) => apiFetch<Product>(`/products/${id}`),

  getCart: () => apiFetch<Cart>("/cart"),
  addToCart: (productId: string, quantity = 1) =>
    apiFetch<Cart>("/cart/items", {
      method: "POST",
      body: JSON.stringify({ productId, quantity }),
    }),
  removeFromCart: (productId: string) =>
    apiFetch<Cart>(`/cart/items/${productId}`, { method: "DELETE" }),

  placeOrder: (body: {
    idempotencyKey: string;
    customerName: string;
    contactNumber: string;
    deliveryAddress: string;
    paymentMethod: "cod" | "stripe";
  }) => apiFetch<Order>("/orders", { method: "POST", body: JSON.stringify(body) }),
  getOrders: () => apiFetch<Order[]>("/orders"),
  cancelOrder: (id: string) => apiFetch<Order>(`/orders/${id}/cancel`, { method: "POST" }),

  initStripe: (orderId: string) =>
    apiFetch<{ sessionId: string; checkoutUrl: string }>("/payments/stripe/init", {
      method: "POST",
      body: JSON.stringify({ orderId }),
    }),
  verifyStripe: (sessionId: string) =>
    apiFetch<Order>("/payments/stripe/verify", {
      method: "POST",
      body: JSON.stringify({ sessionId }),
    }),

  getCustomerOverview: () =>
    apiFetch<{
      totalOrders: number;
      pendingOrders: number;
      completedOrders: number;
      cancelledOrders: number;
      recentOrders: Order[];
    }>("/customer/overview"),

  getAdminOverview: () =>
    apiFetch<{
      totalCustomers: number;
      totalStoreManagers: number;
      totalStores: number;
      totalProducts: number;
      totalOrders: number;
      pendingOrders: number;
      deliveredOrders: number;
      totalRevenue: number;
    }>("/admin/overview"),

  getManagerOverview: () =>
    apiFetch<{
      productsCount: number;
      lowStockCount: number;
      orderBreakdown: Array<{ _id: string; count: number; revenue: number }>;
    }>("/manager/overview"),

  // Manager (scoped to the manager's assigned store on the server)
  getManagerStore: () => apiFetch<Store>("/manager/store"),
  getManagerOrders: () => apiFetch<Order[]>("/manager/orders"),
  updateManagerOrderStatus: (id: string, orderStatus: Order["orderStatus"]) =>
    apiFetch<Order>(`/manager/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ orderStatus }),
    }),
  createManagerProduct: (body: {
    categoryId: string;
    name: string;
    description?: string;
    imageUrl?: string;
    unit: string;
    price: number;
    discountPrice?: number | null;
    stock: number;
    isFeatured?: boolean;
  }) =>
    apiFetch<Product>("/manager/products", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  deleteManagerProduct: (id: string) =>
    apiFetch<null>(`/manager/products/${id}`, { method: "DELETE" }),

  // Admin
  getManagers: () => apiFetch<UserProfile[]>("/admin/managers"),
  updateUserRole: (id: string, body: { role: string; assignedStoreId?: string | null }) =>
    apiFetch<UserProfile>(`/admin/users/${id}/role`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  getAdminTransactions: () => apiFetch<Transaction[]>("/admin/transactions"),
  getTransactions: () => apiFetch<Transaction[]>("/transactions"),

  askAi: (body: { message: string; intent?: string; storeId?: string }) =>
    apiFetch<{ reply: string; referencedProductsCount: number }>("/ai/chat", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};