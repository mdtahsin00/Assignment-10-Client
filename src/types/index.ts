export type UserRole = "customer" | "store_manager" | "admin";

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface UserProfile {
  _id: string;
  authUserId: string;
  name: string;
  email: string;
  photoUrl?: string;
  phone?: string;
  address?: string;
  role: UserRole;
  assignedStoreId?: string | null;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
}

export interface Store {
  _id: string;
  name: string;
  slug: string;
  address: string;
  city: string;
  deliveryFee: number;
  bannerUrl?: string;
}

export interface Product {
  _id: string;
  storeId: Store | string;
  categoryId: Category | string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  unit: string;
  price: number;
  discountPrice?: number | null;
  stock: number;
  isFeatured: boolean;
}

export interface CartItem {
  productId: Product;
  storeId: Store;
  quantity: number;
}

export interface Cart {
  userId: string;
  items: CartItem[];
}

export interface OrderItem {
  productId: string;
  name: string;
  unit: string;
  imageUrl?: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Transaction {
  _id: string;
  transactionRef: string;
  orderId: { _id: string; orderNumber: string } | string;
  customerId?: { _id: string; name: string; email: string } | string;
  provider: "cod" | "stripe";
  providerSessionId?: string | null;
  providerPaymentId?: string | null;
  amount: number;
  currency: string;
  status: "initiated" | "succeeded" | "failed" | "cancelled";
  createdAt: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  storeId: Store | string;
  items: OrderItem[];
  customerName: string;
  contactNumber: string;
  deliveryAddress: string;
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  finalAmount: number;
  paymentMethod: "cod" | "stripe";
  paymentStatus: "pending" | "paid" | "failed" | "cancelled" | "refunded";
  orderStatus: "pending" | "confirmed" | "packed" | "out_for_delivery" | "delivered" | "cancelled";
  createdAt: string;
}