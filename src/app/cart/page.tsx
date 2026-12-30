"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useCart } from "@/context/CartContext";
import { Trash2, Tag, ShoppingBag, ArrowLeft } from "lucide-react";

export default function CartPage() {
  const router = useRouter();
  const {
    cart,
    removeFromCart,
    updateQuantity,
    cartCount,
    totalMrp,
    subtotalPrice,
    totalDiscount,
    totalPayable,
    activeCoupon,
    couponDiscount,
    deliveryFee,
    storeConfig,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const minOrderShortfall =
    storeConfig.checkout.minOrderAmount > 0 &&
    subtotalPrice < storeConfig.checkout.minOrderAmount
      ? storeConfig.checkout.minOrderAmount - subtotalPrice
      : 0;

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
      <div className="min-h-screen flex flex-col bg-white">
        <Header />
        <main className="max-w-4xl mx-auto px-4 py-16 flex-1 text-center flex flex-col items-center justify-center">
          <div className="w-20 h-20 bg-amber-50 text-[#540945] rounded-full flex items-center justify-center mb-4">
            <ShoppingBag className="w-10 h-10" />
          </div>
          <h2 className="text-xl font-bold text-gray-800">Your Cart is Empty</h2>
          <p className="text-xs text-gray-500 mt-1 max-w-sm">
            Looks like you haven&apos;t added any winter styles yet. Explore affordable winter essentials!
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
    <div className="min-h-screen flex flex-col bg-[#F5F5F7] pb-24">
      {/* App-style Top Bar */}
      <div className="sticky top-0 z-40 bg-white border-b border-gray-200 px-3 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="p-1 text-gray-700 hover:text-[#540945] cursor-pointer"
            aria-label="Go back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-sm sm:text-base font-bold text-gray-900">CART</h1>
        </div>

        {/* Meesho App Stepper */}
        <div className="max-w-xl mx-auto mt-3 flex items-center justify-between text-[11px] font-semibold px-2">
          <div className="flex flex-col items-center gap-1">
            <span className="w-5 h-5 rounded-full bg-[#540945] text-white text-[10px] font-bold flex items-center justify-center">
              1
            </span>
            <span className="text-[#540945] font-bold">Cart</span>
          </div>
          <div className="flex-1 h-[2px] bg-gray-200 mx-2 -mt-4" />
          <div className="flex flex-col items-center gap-1">
            <span className="w-5 h-5 rounded-full border border-gray-300 bg-white text-gray-400 text-[10px] font-bold flex items-center justify-center">
              2
            </span>
            <span className="text-gray-400">Address</span>
          </div>
          <div className="flex-1 h-[2px] bg-gray-200 mx-2 -mt-4" />
          <div className="flex flex-col items-center gap-1">
            <span className="w-5 h-5 rounded-full border border-gray-300 bg-white text-gray-400 text-[10px] font-bold flex items-center justify-center">
              3
            </span>
            <span className="text-gray-400">Payment</span>
          </div>
          <div className="flex-1 h-[2px] bg-gray-200 mx-2 -mt-4" />
          <div className="flex flex-col items-center gap-1">
            <span className="w-5 h-5 rounded-full border border-gray-300 bg-white text-gray-400 text-[10px] font-bold flex items-center justify-center">
              4
            </span>
            <span className="text-gray-400">Summary</span>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 flex-1 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column: Cart Items */}
          <div className="lg:col-span-8 space-y-3">
            {cart.map((item) => (
              <div
                key={`${item.product.id}-${item.selectedSize}`}
                className="bg-white p-3.5 sm:p-4 rounded-xl border border-gray-200 shadow-2xs flex flex-col gap-3"
              >
                <div className="flex gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-20 h-24 rounded-lg object-cover border border-gray-200 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xs sm:text-sm font-semibold text-gray-900 line-clamp-2">
                      {item.product.name}
                    </h3>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <span className="text-sm sm:text-base font-bold text-gray-900">
                        ₹{item.product.price}
                      </span>
                      <span className="text-xs text-gray-400 line-through">
                        ₹{item.product.mrp}
                      </span>
                      <span className="text-xs font-semibold text-emerald-600">
                        {item.product.discount}% off
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-3 text-[11px] text-gray-600">
                      <span>
                        Size: <strong className="text-gray-900">{item.selectedSize}</strong>
                      </span>
                      <span>•</span>
                      <span>All issue easy returns</span>
                    </div>
                  </div>
                </div>

                {/* Quantity & Remove Row */}
                <div className="flex items-center justify-between pt-2.5 border-t border-gray-100">
                  <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden text-xs">
                    <button
                      onClick={() =>
                        updateQuantity(item.product.id, item.selectedSize, item.quantity - 1)
                      }
                      className="px-3 py-1 bg-gray-50 hover:bg-gray-100 font-bold text-gray-700 cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-3.5 py-1 font-bold text-gray-900 bg-white">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        updateQuantity(item.product.id, item.selectedSize, item.quantity + 1)
                      }
                      className="px-3 py-1 bg-gray-50 hover:bg-gray-100 font-bold text-gray-700 cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.product.id, item.selectedSize)}
                    className="text-xs text-gray-500 hover:text-red-500 flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>REMOVE</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Right Column: Coupons & Price Details */}
          <div className="lg:col-span-4 space-y-3">
            {/* Coupon Box */}
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
              <span className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5 mb-2.5">
                <Tag className="w-4 h-4 text-[#540945]" />
                Apply Coupon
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
                    className="bg-[#540945] text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-[#3D0632] transition cursor-pointer"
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
            <div id="price-details" className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
              <h3 className="text-sm font-bold text-gray-900 pb-2.5 border-b border-gray-100">
                Price Details ({cartCount} {cartCount === 1 ? "Item" : "Items"})
              </h3>
              <div className="space-y-2 py-3 text-xs border-b border-gray-100">
                <div className="flex justify-between text-gray-600">
                  <span>Total Product Price</span>
                  <span>+ ₹{totalMrp}</span>
                </div>
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Total Discounts</span>
                  <span>- ₹{totalDiscount}</span>
                </div>
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>Coupon Discount</span>
                    <span>- ₹{couponDiscount}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Fee</span>
                  <span className={deliveryFee === 0 ? "text-emerald-600 font-semibold" : ""}>
                    {deliveryFee === 0 ? "FREE" : `+ ₹${deliveryFee}`}
                  </span>
                </div>
              </div>

              <div className="pt-3 flex justify-between items-baseline font-bold text-gray-900">
                <span className="text-sm">Order Total</span>
                <span className="text-base">₹{totalPayable}</span>
              </div>

              {minOrderShortfall > 0 && (
                <div className="mt-3 bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold px-3 py-2 rounded-lg text-center">
                  Add ₹{minOrderShortfall} more to reach minimum order of ₹{storeConfig.checkout.minOrderAmount}
                </div>
              )}

              {totalDiscount + couponDiscount > 0 && (
                <div className="mt-3 bg-emerald-50 text-emerald-700 text-[11px] font-semibold px-3 py-2 rounded-lg text-center">
                  Yay! Your total discount is ₹{totalDiscount + couponDiscount}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Meesho App Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 z-40 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div>
            <span className="text-base sm:text-lg font-extrabold text-gray-900 block leading-tight">
              ₹{totalPayable}
            </span>
            <a
              href="#price-details"
              className="text-[11px] font-bold text-[#540945] uppercase tracking-wide"
            >
              View Price Details
            </a>
          </div>
          <button
            disabled={minOrderShortfall > 0}
            onClick={() => router.push("/checkout")}
            className="bg-[#540945] hover:bg-[#3D0632] text-white font-bold px-8 py-3 rounded-lg text-sm transition shadow-sm cursor-pointer disabled:opacity-50"
          >
            Continue
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
}
