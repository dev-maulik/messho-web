export interface Product {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  price: number;
  mrp: number;
  discount: number;
  rating: number;
  ratingCount: number;
  reviewCount: number;
  deliveryFee: number;
  deliveryDays: number;
  sizes: string[];
  images: string[];
  description: string;
  fabric: string;
  pattern: string;
  color: string;
  seller: {
    name: string;
    rating: number;
    followerCount: number;
    productCount: number;
  };
  inStock: boolean;
  isBestSeller?: boolean;
  reviews?: {
    id: string;
    userName: string;
    rating: number;
    date: string;
    comment: string;
    verifiedBuyer: boolean;
  }[];
}

export interface CartItem {
  product: Product;
  selectedSize: string;
  quantity: number;
}

export interface DeliveryAddress {
  fullName: string;
  phone: string;
  pincode: string;
  houseNumber: string;
  roadName: string;
  city: string;
  state: string;
  landmark?: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  address: DeliveryAddress;
  paymentMethod: "paytm" | "cod";
  paymentStatus: "PENDING" | "PAID" | "FAILED" | "COD";
  paytmTransactionId?: string;
  totalAmount: number;
  discountAmount: number;
  deliveryFee: number;
  orderDate: string;
  estimatedDeliveryDate: string;
  status: "Ordered" | "Shipped" | "Near Delivery Hub" | "Out for Delivery" | "Delivered";
}

export interface CategoryConfig {
  id: string;
  name: string;
  label: string;
  subtitle: string;
  image: string;
  subcategories: string[];
  sortOrder: number;
  isActive: boolean;
}

export interface CouponConfig {
  code: string;
  discountType: "flat" | "percent";
  value: number;
  minOrderAmount: number;
  maxDiscount?: number;
  description: string;
  isActive: boolean;
}

export interface SaleBannerConfig {
  enabled: boolean;
  badgeLine1: string;
  badgeLine2: string;
  title: string;
  subtitle: string;
  gradientFrom: string;
  gradientVia: string;
  gradientTo: string;
}

export type UpiAppId = "gpay" | "phonepe" | "paytm" | "all_upi";

export interface CheckoutConfig {
  enablePaytm: boolean;
  enableCod: boolean;
  enabledUpiApps: Record<UpiAppId, boolean>;
  paytmMerchantUpiId: string;
  paytmMerchantName: string;
  requireUtrOnUpi: boolean;
  defaultDeliveryFee: number;
  freeDeliveryAbove: number;
  defaultDeliveryDays: number;
  minOrderAmount: number;
}

export interface PaytmGatewaySettings {
  mid: string;
  merchantKey: string;
  website: string;
  environment: "TEST" | "PROD";
  webhookSecret: string;
}

export interface SellerConfig {
  name: string;
  rating: number;
  followerCount: number;
  productCount: number;
}

export interface StoreConfig {
  storeName: string;
  storeSubtitle: string;
  saleBanner: SaleBannerConfig;
  checkout: CheckoutConfig;
  defaultSeller: SellerConfig;
  categories: CategoryConfig[];
  coupons: CouponConfig[];
  updatedAt?: string;
}
