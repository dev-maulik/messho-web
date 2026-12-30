"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  Product,
  CartItem,
  DeliveryAddress,
  Order,
  StoreConfig,
} from "@/types";
import { initialProducts } from "@/data/mockProducts";
import { DEFAULT_STORE_CONFIG } from "@/data/defaultConfig";
import { calculateB2G1Offer, cartItemKey } from "@/lib/b2g1";

export interface ActionResult {
  success: boolean;
  error?: string;
  warning?: string;
}

interface CartContextType {
  products: Product[];
  storeConfig: StoreConfig;
  cart: CartItem[];
  wishlist: string[];
  addresses: DeliveryAddress[];
  selectedAddress: DeliveryAddress | null;
  orders: Order[];
  activeCoupon: string | null;
  couponDiscount: number;
  deliveryFee: number;
  addProduct: (product: Product) => Promise<ActionResult>;
  updateProduct: (product: Product) => Promise<ActionResult>;
  deleteProduct: (id: string) => Promise<ActionResult>;
  updateStoreConfig: (config: StoreConfig) => Promise<ActionResult>;
  refreshConfig: () => Promise<void>;
  refreshProducts: () => Promise<void>;
  addToCart: (product: Product, selectedSize?: string, quantity?: number) => void;
  removeFromCart: (productId: string, selectedSize: string) => void;
  updateQuantity: (productId: string, selectedSize: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  saveAddress: (address: DeliveryAddress) => void;
  setSelectedAddress: (address: DeliveryAddress) => void;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  createOrder: (paymentMethod: "paytm" | "cod", paytmTxnId?: string) => Promise<Order>;
  recordCompletedOrder: (order: Order) => void;
  updateOrderStatus: (orderId: string, status: Order["status"]) => Promise<ActionResult>;
  cartCount: number;
  totalMrp: number;
  rawSubtotal: number;
  b2g1Discount: number;
  freeUnitsByKey: Record<string, number>;
  subtotalPrice: number;
  totalDiscount: number;
  totalPayable: number;
  isCartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [storeConfig, setStoreConfig] = useState<StoreConfig>(DEFAULT_STORE_CONFIG);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [addresses, setAddresses] = useState<DeliveryAddress[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<DeliveryAddress | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeCoupon, setActiveCoupon] = useState<string | null>(null);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);

  const openCartDrawer = useCallback(() => setIsCartDrawerOpen(true), []);
  const closeCartDrawer = useCallback(() => setIsCartDrawerOpen(false), []);

  const refreshProducts = useCallback(async () => {
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
      const data = await res.json();
      if (data?.success && Array.isArray(data.products) && data.products.length > 0) {
        setProducts(data.products);
        if (data.source === "local") {
          try {
            localStorage.setItem("meesho_products_cache", JSON.stringify(data.products));
          } catch {}
        }
      }
    } catch {
      // keep existing products
    }
  }, []);

  const refreshConfig = useCallback(async () => {
    try {
      const res = await fetch("/api/config", { cache: "no-store" });
      const data = await res.json();
      if (data?.success && data.config) {
        setStoreConfig(data.config);
        try {
          localStorage.setItem("meesho_store_config", JSON.stringify(data.config));
        } catch {}
      }
    } catch {
      // keep existing config
    }
  }, []);

  // Load persisted client state + fetch live products, config & orders
  useEffect(() => {
    let cancelled = false;
    const hydrateFromStorage = async () => {
      await Promise.resolve();
      if (cancelled) return;
      try {
        const savedCart = localStorage.getItem("meesho_cart");
        if (savedCart) setCart(JSON.parse(savedCart));

        const savedWishlist = localStorage.getItem("meesho_wishlist");
        if (savedWishlist) setWishlist(JSON.parse(savedWishlist));

        const savedAddresses = localStorage.getItem("meesho_addresses");
        if (savedAddresses) {
          const parsed = JSON.parse(savedAddresses);
          if (parsed.length > 0) {
            setAddresses(parsed);
            setSelectedAddress(parsed[0]);
          }
        }

        const savedOrders = localStorage.getItem("meesho_orders");
        if (savedOrders) setOrders(JSON.parse(savedOrders));

        const savedConfig = localStorage.getItem("meesho_store_config");
        if (savedConfig) {
          const parsedConfig = JSON.parse(savedConfig) as StoreConfig;
          setStoreConfig({
            ...DEFAULT_STORE_CONFIG,
            ...parsedConfig,
            checkout: {
              ...DEFAULT_STORE_CONFIG.checkout,
              ...(parsedConfig.checkout || {}),
              enabledUpiApps: {
                ...DEFAULT_STORE_CONFIG.checkout.enabledUpiApps,
                ...(parsedConfig.checkout?.enabledUpiApps || {}),
              },
            },
          });
        }

        await Promise.all([refreshProducts(), refreshConfig()]);

        const savedIdsRaw = localStorage.getItem("meesho_my_order_ids");
        const myIds: string[] = savedIdsRaw ? JSON.parse(savedIdsRaw) : [];
        if (myIds.length > 0) {
          fetch(`/api/orders?ids=${encodeURIComponent(myIds.join(","))}`, {
            cache: "no-store",
          })
            .then((res) => res.json())
            .then((data) => {
              if (!cancelled && data?.success && Array.isArray(data.orders)) {
                setOrders(data.orders);
              }
            })
            .catch(() => {});
        }
      } catch {
        // ignore storage errors
      }
    };

    void hydrateFromStorage();
    return () => {
      cancelled = true;
    };
  }, [refreshProducts, refreshConfig]);

  useEffect(() => {
    try {
      localStorage.setItem("meesho_cart", JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem("meesho_wishlist", JSON.stringify(wishlist));
    } catch {}
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem("meesho_orders", JSON.stringify(orders));
    } catch {}
  }, [orders]);

  const addProduct = async (newProduct: Product): Promise<ActionResult> => {
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProduct),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        return {
          success: false,
          error: data?.error || "Failed to publish product",
        };
      }
      setProducts((prev) => [data.product, ...prev.filter((p) => p.id !== data.product.id)]);
      return { success: true };
    } catch {
      return { success: false, error: "Network error while creating product" };
    }
  };

  const updateProduct = async (updatedProduct: Product): Promise<ActionResult> => {
    try {
      const res = await fetch("/api/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedProduct),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        return {
          success: false,
          error: data?.error || "Failed to update product",
        };
      }
      setProducts((prev) =>
        prev.map((p) => (p.id === updatedProduct.id ? data.product : p))
      );
      return { success: true };
    } catch {
      return { success: false, error: "Network error while updating product" };
    }
  };

  const deleteProduct = async (id: string): Promise<ActionResult> => {
    try {
      const res = await fetch(`/api/products?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        return {
          success: false,
          error: data?.error || "Failed to delete product",
        };
      }
      setProducts((prev) => prev.filter((p) => p.id !== id));
      return { success: true };
    } catch {
      return { success: false, error: "Network error while deleting product" };
    }
  };

  const updateStoreConfig = async (config: StoreConfig): Promise<ActionResult> => {
    try {
      const res = await fetch("/api/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        return {
          success: false,
          error: data?.error || "Failed to save store configuration",
        };
      }
      setStoreConfig(data.config);
      try {
        localStorage.setItem("meesho_store_config", JSON.stringify(data.config));
      } catch {}
      return { success: true, warning: data.warning };
    } catch {
      return { success: false, error: "Network error while saving configuration" };
    }
  };

  const addToCart = (product: Product, selectedSize?: string, quantity = 1) => {
    const size = selectedSize || product.sizes[0] || "Free Size";
    setCart((prev) => {
      const exists = prev.some(
        (item) => item.product.id === product.id && item.selectedSize === size
      );
      if (exists) {
        // Do not auto-increment when item is already in cart; only the '+' control increases count
        return prev;
      }
      return [...prev, { product, selectedSize: size, quantity }];
    });
  };

  const removeFromCart = (productId: string, selectedSize: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.product.id === productId && item.selectedSize === selectedSize)
      )
    );
  };

  const updateQuantity = (productId: string, selectedSize: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, selectedSize);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId && item.selectedSize === selectedSize
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    setActiveCoupon(null);
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const saveAddress = (newAddr: DeliveryAddress) => {
    const next = [newAddr, ...addresses];
    setAddresses(next);
    setSelectedAddress(newAddr);
    try {
      localStorage.setItem("meesho_addresses", JSON.stringify(next));
    } catch {}
  };

  // Calculations (including Buy 2 Get 1 Free)
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const totalMrp = cart.reduce((total, item) => total + item.product.mrp * item.quantity, 0);
  const b2g1Summary = calculateB2G1Offer(
    cart.map((item) => ({
      key: cartItemKey(item),
      unitPrice: item.product.price,
      quantity: item.quantity,
    }))
  );
  const rawSubtotal = b2g1Summary.rawSubtotal;
  const b2g1Discount = b2g1Summary.b2g1Discount;
  const freeUnitsByKey = b2g1Summary.freeUnitsByKey;
  const subtotalPrice = b2g1Summary.effectiveSubtotal;
  const totalDiscount = Math.max(0, totalMrp - subtotalPrice);

  const couponDiscount = (() => {
    if (!activeCoupon) return 0;
    const match = storeConfig.coupons.find(
      (c) => c.isActive && c.code.toUpperCase() === activeCoupon.toUpperCase()
    );
    if (!match || subtotalPrice < (match.minOrderAmount || 0)) return 0;
    let d =
      match.discountType === "percent"
        ? Math.round((subtotalPrice * match.value) / 100)
        : match.value;
    if (match.discountType === "percent" && match.maxDiscount && match.maxDiscount > 0) {
      d = Math.min(d, match.maxDiscount);
    }
    return Math.max(0, Math.min(d, subtotalPrice));
  })();

  const deliveryFee = (() => {
    const fee = Number(storeConfig.checkout.defaultDeliveryFee || 0);
    if (fee <= 0 || cart.length === 0) return 0;
    const freeAbove = Number(storeConfig.checkout.freeDeliveryAbove || 0);
    if (freeAbove > 0 && subtotalPrice >= freeAbove) return 0;
    return fee;
  })();

  const totalPayable = Math.max(0, subtotalPrice - couponDiscount + deliveryFee);

  const applyCoupon = (code: string) => {
    const upper = code.trim().toUpperCase();
    const match = storeConfig.coupons.find(
      (c) => c.isActive && c.code.toUpperCase() === upper
    );
    if (!match) {
      const sampleCodes = storeConfig.coupons
        .filter((c) => c.isActive)
        .slice(0, 2)
        .map((c) => `'${c.code}'`)
        .join(" or ");
      return {
        success: false,
        message: sampleCodes
          ? `Invalid coupon. Try ${sampleCodes}.`
          : "Invalid or expired coupon code.",
      };
    }

    if (match.minOrderAmount > 0 && subtotalPrice < match.minOrderAmount) {
      return {
        success: false,
        message: `Minimum order of ₹${match.minOrderAmount} required for ${match.code}.`,
      };
    }

    setActiveCoupon(match.code.toUpperCase());
    return {
      success: true,
      message: match.description || `Coupon ${match.code} applied!`,
    };
  };

  const removeCoupon = () => {
    setActiveCoupon(null);
  };

  const recordCompletedOrder = (order: Order) => {
    setOrders((prev) => {
      const exists = prev.some((o) => o.id === order.id);
      return exists ? prev.map((o) => (o.id === order.id ? order : o)) : [order, ...prev];
    });
    try {
      const raw = localStorage.getItem("meesho_my_order_ids");
      const ids: string[] = raw ? JSON.parse(raw) : [];
      if (!ids.includes(order.id)) {
        localStorage.setItem("meesho_my_order_ids", JSON.stringify([order.id, ...ids]));
      }
    } catch {}
    clearCart();
  };

  const createOrder = async (
    paymentMethod: "paytm" | "cod",
    paytmTxnId?: string
  ): Promise<Order> => {
    const addressToUse = selectedAddress || addresses[0];
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart,
          address: addressToUse,
          paymentMethod,
          couponCode: activeCoupon,
          paytmTransactionId: paytmTxnId,
        }),
      });
      const data = await res.json();
      if (data?.success && data.order) {
        recordCompletedOrder(data.order);
        return data.order as Order;
      }
    } catch {}

    const orderId = "MSH-" + Math.floor(100000 + Math.random() * 900000);
    const today = new Date();
    const deliveryDateObj = new Date();
    deliveryDateObj.setDate(
      today.getDate() + Math.max(1, storeConfig.checkout.defaultDeliveryDays || 3)
    );

    const newOrder: Order = {
      id: orderId,
      items: [...cart],
      address: addressToUse,
      paymentMethod,
      paymentStatus: paymentMethod === "paytm" ? "PAID" : "COD",
      paytmTransactionId:
        paytmTxnId || (paymentMethod === "paytm" ? "PTM" + Date.now() : undefined),
      totalAmount: totalPayable,
      discountAmount: totalDiscount + couponDiscount,
      deliveryFee,
      orderDate: today.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      estimatedDeliveryDate: deliveryDateObj.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
      }),
      status: "Ordered",
    };

    recordCompletedOrder(newOrder);
    return newOrder;
  };

  const updateOrderStatus = async (
    orderId: string,
    status: Order["status"]
  ): Promise<ActionResult> => {
    try {
      const res = await fetch("/api/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        return {
          success: false,
          error: data?.error || "Failed to update order status",
        };
      }
      setOrders((prev) =>
        prev.map((ord) => (ord.id === orderId ? { ...ord, status } : ord))
      );
      return { success: true };
    } catch {
      return { success: false, error: "Network error while updating order" };
    }
  };

  return (
    <CartContext.Provider
      value={{
        products,
        storeConfig,
        cart,
        wishlist,
        addresses,
        selectedAddress,
        orders,
        activeCoupon,
        couponDiscount,
        deliveryFee,
        addProduct,
        updateProduct,
        deleteProduct,
        updateStoreConfig,
        refreshConfig,
        refreshProducts,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        toggleWishlist,
        saveAddress,
        setSelectedAddress,
        applyCoupon,
        removeCoupon,
        createOrder,
        recordCompletedOrder,
        updateOrderStatus,
        cartCount,
        totalMrp,
        rawSubtotal,
        b2g1Discount,
        freeUnitsByKey,
        subtotalPrice,
        totalDiscount,
        totalPayable,
        isCartDrawerOpen,
        openCartDrawer,
        closeCartDrawer,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
