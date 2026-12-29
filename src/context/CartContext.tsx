"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Product, CartItem, DeliveryAddress, Order } from "@/types";
import { initialProducts } from "@/data/mockProducts";

interface CartContextType {
  products: Product[];
  cart: CartItem[];
  wishlist: string[];
  addresses: DeliveryAddress[];
  selectedAddress: DeliveryAddress | null;
  orders: Order[];
  activeCoupon: string | null;
  couponDiscount: number;
  addProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  addToCart: (product: Product, selectedSize?: string, quantity?: number) => void;
  removeFromCart: (productId: string, selectedSize: string) => void;
  updateQuantity: (productId: string, selectedSize: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  saveAddress: (address: DeliveryAddress) => void;
  setSelectedAddress: (address: DeliveryAddress) => void;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  createOrder: (paymentMethod: "paytm" | "cod", paytmTxnId?: string) => Order;
  updateOrderStatus: (orderId: string, status: Order["status"]) => void;
  cartCount: number;
  totalMrp: number;
  totalDiscount: number;
  totalPayable: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [addresses, setAddresses] = useState<DeliveryAddress[]>([
    {
      fullName: "Rahul Sharma",
      phone: "9876543210",
      pincode: "110001",
      houseNumber: "Flat 402, Royal Residency",
      roadName: "Connaught Place, Central Delhi",
      city: "New Delhi",
      state: "Delhi",
      landmark: "Near Metro Station Gate 2",
    },
  ]);
  const [selectedAddress, setSelectedAddress] = useState<DeliveryAddress | null>(addresses[0]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeCoupon, setActiveCoupon] = useState<string | null>(null);
  const [couponDiscount, setCouponDiscount] = useState<number>(0);

  // Load persisted state from localStorage on client mount
  useEffect(() => {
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

      const savedProducts = localStorage.getItem("meesho_custom_products");
      if (savedProducts) {
        const custom = JSON.parse(savedProducts);
        setProducts([...custom, ...initialProducts]);
      }
    } catch {
      // ignore SSR or storage errors
    }
  }, []);

  // Save to localStorage on change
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

  const addProduct = (newProduct: Product) => {
    setProducts((prev) => [newProduct, ...prev]);
    try {
      const saved = localStorage.getItem("meesho_custom_products");
      const list = saved ? JSON.parse(saved) : [];
      localStorage.setItem("meesho_custom_products", JSON.stringify([newProduct, ...list]));
    } catch {}
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const addToCart = (product: Product, selectedSize?: string, quantity = 1) => {
    const size = selectedSize || product.sizes[0] || "Free Size";
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.selectedSize === size
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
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
    setCouponDiscount(0);
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const saveAddress = (newAddr: DeliveryAddress) => {
    setAddresses((prev) => [newAddr, ...prev]);
    setSelectedAddress(newAddr);
    try {
      localStorage.setItem("meesho_addresses", JSON.stringify([newAddr, ...addresses]));
    } catch {}
  };

  const applyCoupon = (code: string) => {
    const upper = code.trim().toUpperCase();
    if (upper === "MEESHO100" || upper === "WELCOME100") {
      setActiveCoupon(upper);
      setCouponDiscount(100);
      return { success: true, message: "Coupon applied! ₹100 instant discount." };
    }
    if (upper === "PAYTM50") {
      setActiveCoupon(upper);
      setCouponDiscount(50);
      return { success: true, message: "Paytm offer applied! ₹50 extra discount." };
    }
    return { success: false, message: "Invalid coupon. Try 'MEESHO100' or 'PAYTM50'." };
  };

  const removeCoupon = () => {
    setActiveCoupon(null);
    setCouponDiscount(0);
  };

  // Calculations
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const totalMrp = cart.reduce((total, item) => total + item.product.mrp * item.quantity, 0);
  const subtotalPrice = cart.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );
  const totalDiscount = totalMrp - subtotalPrice;
  const totalPayable = Math.max(0, subtotalPrice - couponDiscount);

  const createOrder = (paymentMethod: "paytm" | "cod", paytmTxnId?: string): Order => {
    const orderId = "MSH-" + Math.floor(100000 + Math.random() * 900000);
    const today = new Date();
    const deliveryDateObj = new Date();
    deliveryDateObj.setDate(today.getDate() + 3);

    const newOrder: Order = {
      id: orderId,
      items: [...cart],
      address: selectedAddress || addresses[0],
      paymentMethod,
      paymentStatus: paymentMethod === "paytm" ? "PAID" : "COD",
      paytmTransactionId: paytmTxnId || (paymentMethod === "paytm" ? "PTM" + Date.now() : undefined),
      totalAmount: totalPayable,
      discountAmount: totalDiscount + couponDiscount,
      deliveryFee: 0,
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

    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: Order["status"]) => {
    setOrders((prev) =>
      prev.map((ord) => (ord.id === orderId ? { ...ord, status } : ord))
    );
  };

  return (
    <CartContext.Provider
      value={{
        products,
        cart,
        wishlist,
        addresses,
        selectedAddress,
        orders,
        activeCoupon,
        couponDiscount,
        addProduct,
        deleteProduct,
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
        updateOrderStatus,
        cartCount,
        totalMrp,
        totalDiscount,
        totalPayable,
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
