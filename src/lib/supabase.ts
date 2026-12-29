import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { Product, Order } from "@/types";

let cachedAdminClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(
    url &&
      key &&
      !url.includes("your-project-id") &&
      !key.includes("your_supabase")
  );
}

/**
 * Server-side Supabase client (uses Service Role Key when available so backend APIs
 * can securely manage products and orders).
 */
export function getSupabaseAdmin(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (cachedAdminClient) return cachedAdminClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  cachedAdminClient = createClient(url, key, {
    auth: { persistSession: false },
  });
  return cachedAdminClient;
}

export function mapDbProductToApp(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    name: String(row.name),
    category: String(row.category),
    subcategory: String(row.subcategory || "Winter Wear"),
    price: Number(row.price),
    mrp: Number(row.mrp),
    discount: Number(row.discount || 0),
    rating: Number(row.rating || 4.5),
    ratingCount: Number(row.rating_count || 1),
    reviewCount: Number(row.review_count || 1),
    deliveryFee: Number(row.delivery_fee || 0),
    deliveryDays: Number(row.delivery_days || 3),
    sizes: Array.isArray(row.sizes) ? (row.sizes as string[]) : ["Free Size"],
    images: Array.isArray(row.images) ? (row.images as string[]) : [],
    description: String(row.description || ""),
    fabric: String(row.fabric || "Cotton"),
    pattern: String(row.pattern || "Solid"),
    color: String(row.color || "Multicolor"),
    seller: (row.seller as Product["seller"]) || {
      name: "Meesho Supplier",
      rating: 4.5,
      followerCount: 100,
      productCount: 10,
    },
    inStock: Boolean(row.in_stock ?? true),
    isBestSeller: Boolean(row.is_best_seller ?? false),
  };
}

export function mapDbOrderToApp(row: Record<string, unknown>): Order {
  return {
    id: String(row.id),
    items: (row.items as Order["items"]) || [],
    address: row.address as Order["address"],
    paymentMethod: (row.payment_method as "paytm" | "cod") || "cod",
    paymentStatus: (row.payment_status as Order["paymentStatus"]) || "PENDING",
    paytmTransactionId: row.paytm_transaction_id
      ? String(row.paytm_transaction_id)
      : undefined,
    totalAmount: Number(row.total_amount),
    discountAmount: Number(row.discount_amount || 0),
    deliveryFee: Number(row.delivery_fee || 0),
    orderDate: String(row.order_date),
    estimatedDeliveryDate: String(row.estimated_delivery_date),
    status: (row.status as Order["status"]) || "Ordered",
  };
}
