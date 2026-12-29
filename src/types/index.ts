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
  paymentStatus: "PENDING" | "PAID" | "COD";
  paytmTransactionId?: string;
  totalAmount: number;
  discountAmount: number;
  deliveryFee: number;
  orderDate: string;
  estimatedDeliveryDate: string;
  status: "Ordered" | "Shipped" | "Near Delivery Hub" | "Out for Delivery" | "Delivered";
}
