"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import { useCart } from "@/context/CartContext";
import { Trash2, ShieldCheck, Tag, ShoppingBag, ArrowRight } from "lucide-react";

export default function CartPage() {
  const router = useRouter();
  const {
    cart,
    removeFromCart,
    updateQuantity,
    totalMrp,
    totalDiscount,
    totalPayable,
    activeCoupon,
    couponDiscount,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponCode, setCouponCode] = useState("");
  const [couponMsg, setCouponMsg] = useState<{ success: boolean; message: string } | null>(null);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    const res = applyCoupon(couponCode);
    setCouponMsg(res);
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F9F9F9]">
        <Header />
        <main className="max-w-4xl mx-auto px-4 py-16 flex-1 text-center flex flex-col items-center justify-center">
          <div className="w-20 h-20 bg-amber-50 text-[#540945] rounded-full flex items-center justify-center mb-4">
            <ShoppingBag className="w-10 h-10" />
          </div>
          <h2 className="text-xl font-bold text-gray-800">Your Cart is Empty</h2>
          <p className="text-xs text-gray-500 mt-1 max-w-sm">
            Looks like you haven&apos;t added any styles yet. Explore thousands of affordable products and enjoy free delivery!
          </p>
          <Link
            href="/"
            className="mt-6 bg-[#540945] hover:bg-[#3D0632] text-white text-xs font-bold px-6 py-3 rounded-lg shadow-sm transition"
          >
            Explore Products
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white pb-16 md:pb-0">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        {/* Step indicator */}
        <div className="max-w-md mx-auto mb-8 flex items-center justify-between text-xs font-semibold">
          <span className="text-[#540945] border-b-2 border-[#540945] pb-1">1. Cart Items</span>
          <span className="text-gray-400">2. Delivery Address</span>
          <span className="text-gray-400">3. Paytm Payment</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Cart Items */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex items-center justify-between">
              <span className="font-bold text-sm text-gray-900">
                Cart Items ({cart.length})
              </span>
              <span className="text-xs text-emerald-600 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full">
                All Items Eligible for FREE Delivery
              </span>
            </div>

            {cart.map((item) => (
              <div
                key={`${item.product.id}-${item.selectedSize}`}
                className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-xs flex flex-col sm:flex-row gap-4 items-start justify-between"
              >
                <div className="flex gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-20 h-24 sm:w-24 sm:h-28 rounded-lg object-cover border border-gray-200 flex-shrink-0"
                  />
                  <div>
                    <h3 className="text-xs sm:text-sm font-semibold text-gray-800 line-clamp-2">
                      {item.product.name}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Size: <span className="font-semibold text-gray-700">{item.selectedSize}</span>
                    </p>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-base font-bold text-gray-900">
                        ₹{item.product.price}
                      </span>
                      <span className="text-xs text-gray-400 line-through">
                        ₹{item.product.mrp}
                      </span>
                      <span className="text-xs font-semibold text-emerald-600">
                        {item.product.discount}% off
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-400 mt-1">
                      Supplier: {item.product.seller.name}
                    </p>
                  </div>
                </div>

                {/* Quantity and Remove */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                  <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden text-xs">
                    <button
                      onClick={() =>
                        updateQuantity(item.product.id, item.selectedSize, item.quantity - 1)
                      }
                      className="px-2.5 py-1 bg-gray-50 hover:bg-gray-100 font-bold text-gray-600 transition"
                    >
                      -
                    </button>
                    <span className="px-3 py-1 font-semibold text-gray-800">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        updateQuantity(item.product.id, item.selectedSize, item.quantity + 1)
                      }
                      className="px-2.5 py-1 bg-gray-50 hover:bg-gray-100 font-bold text-gray-600 transition"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.product.id, item.selectedSize)}
                    className="text-xs text-gray-400 hover:text-red-500 flex items-center gap-1 transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Right Column: Price Details & Coupons */}
          <div className="lg:col-span-4 space-y-4">
            {/* Coupon Box */}
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
              <span className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5 mb-3">
                <Tag className="w-4 h-4 text-[#540945]" />
                Apply Coupon / Discount
              </span>
              {activeCoupon ? (
                <div className="flex items-center justify-between bg-amber-50 p-3 rounded-lg border border-amber-200">
                  <div>
                    <span className="text-xs font-bold text-[#540945] block">{activeCoupon}</span>
                    <span className="text-[11px] text-gray-600">Saved ₹{couponDiscount} extra!</span>
                  </div>
                  <button
                    onClick={removeCoupon}
                    className="text-xs text-red-500 font-semibold hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter MEESHO100 or PAYTM50"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-xs uppercase focus:outline-none focus:border-[#540945]"
                  />
                  <button
                    type="submit"
                    className="bg-[#540945] text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-[#3D0632] transition"
                  >
                    Apply
                  </button>
                </form>
              )}
              {couponMsg && (
                <p
                  className={`text-xs mt-2 font-medium ${
                    couponMsg.success ? "text-emerald-600" : "text-red-500"
                  }`}
                >
                  {couponMsg.message}
                </p>
              )}
            </div>

            {/* Price Breakdown */}
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
              <h3 className="text-sm font-bold text-gray-900 pb-3 border-b border-gray-100">
                Price Details ({cart.length} Items)
              </h3>
              <div className="space-y-2.5 py-4 text-xs border-b border-gray-100">
                <div className="flex justify-between text-gray-600">
                  <span>Total Product Price (MRP)</span>
                  <span>₹{totalMrp}</span>
                </div>
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Total Discounts</span>
                  <span>-₹{totalDiscount}</span>
                </div>
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>Coupon Discount</span>
                    <span>-₹{couponDiscount}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Charges</span>
                  <span className="text-emerald-600 font-bold uppercase">FREE</span>
                </div>
              </div>

              <div className="pt-4 flex justify-between items-baseline font-bold text-gray-900">
                <span className="text-sm">Order Total</span>
                <span className="text-lg">₹{totalPayable}</span>
              </div>

              <button
                onClick={() => router.push("/checkout")}
                className="mt-5 w-full bg-[#540945] hover:bg-[#3D0632] text-white font-bold py-3.5 rounded-xl text-sm transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Continue to Delivery</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Safe & Secure Guarantee */}
            <div className="flex items-center gap-3 p-3 bg-amber-50/50 rounded-xl border border-amber-200 text-xs text-gray-600">
              <ShieldCheck className="w-5 h-5 text-[#540945] flex-shrink-0" />
              <span>
                Safe and Secure Payments. 100% Authentic products directly from certified manufacturers.
              </span>
            </div>
          </div>
        </div>
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
