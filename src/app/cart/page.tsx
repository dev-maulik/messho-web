"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CheckoutStepper from "@/components/CheckoutStepper";
import { useCart } from "@/context/CartContext";
import { Trash2, Tag, ShoppingBag, ArrowLeft, ShieldCheck } from "lucide-react";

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
          <div className="w-20 h-20 bg-[#FDF4FA] text-[#9F2089] rounded-full flex items-center justify-center mb-4">
            <ShoppingBag className="w-10 h-10" />
          </div>
          <h2 className="text-xl font-bold text-[#353543]">Your Cart is Empty</h2>
          <p className="text-xs text-[#616173] mt-1 max-w-sm">
            Looks like you haven&apos;t added any styles yet. Explore affordable essentials and Mega Deals!
          </p>
          <Link
            href="/"
            className="mt-6 bg-[#9F2089] hover:bg-[#570D48] text-white text-xs font-bold px-6 py-3 rounded-lg shadow-sm transition"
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
      <div className="sticky top-0 z-40 bg-white border-b border-[#EAEAF2] px-3 sm:px-6 pt-3 pb-2">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="p-1 text-[#353543] hover:text-[#9F2089] cursor-pointer"
            aria-label="Go back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-sm sm:text-base font-bold text-[#353543]">CART</h1>
        </div>

        {/* Reference Meesho 4-Step Progress Stepper */}
        <CheckoutStepper activeStep={1} />
      </div>

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 flex-1 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column: Cart Items */}
          <div className="lg:col-span-8 space-y-3">
            {cart.map((item) => (
              <div
                key={`${item.product.id}-${item.selectedSize}`}
                className="bg-white p-3.5 sm:p-4 rounded-xl border border-[#EAEAF2] shadow-2xs flex flex-col gap-3"
              >
                <div className="flex gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-20 h-20 rounded-lg object-cover border border-[#EAEAF2] flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xs sm:text-sm font-semibold text-[#353543] line-clamp-2">
                      {item.product.name}
                    </h3>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <span className="text-sm sm:text-base font-bold text-[#353543]">
                        ₹{item.product.price}
                      </span>
                      <span className="text-xs text-[#8B8BA3] line-through">
                        ₹{item.product.mrp}
                      </span>
                      <span className="text-xs font-semibold text-[#038D63]">
                        {item.product.discount}% Off
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2.5 text-[11px] text-[#616173] flex-wrap">
                      <span>
                        Size: <strong className="text-[#353543]">{item.selectedSize}</strong>
                      </span>
                      <span>•</span>
                      <span>All issue easy returns</span>
                    </div>
                  </div>
                </div>

                {/* Quantity & Remove Row */}
                <div className="flex items-center justify-between pt-2.5 border-t border-[#EAEAF2]">
                  <div className="flex items-center border border-[#D5D5E0] rounded-lg overflow-hidden text-xs">
                    <button
                      onClick={() =>
                        updateQuantity(item.product.id, item.selectedSize, item.quantity - 1)
                      }
                      className="px-3 py-1 bg-[#F8F8FB] hover:bg-[#EAEAF2] font-bold text-[#353543] cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-3.5 py-1 font-bold text-[#353543] bg-white">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        updateQuantity(item.product.id, item.selectedSize, item.quantity + 1)
                      }
                      className="px-3 py-1 bg-[#F8F8FB] hover:bg-[#EAEAF2] font-bold text-[#353543] cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.product.id, item.selectedSize)}
                    className="text-xs text-[#616173] hover:text-[#ED3843] flex items-center gap-1 font-bold cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>REMOVE</span>
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#616173] bg-[#F8F8FB] px-3 py-1.5 rounded-lg">
                  <span>Shipping</span>
                  <span className="font-bold text-[#038D63]">FREE</span>
                </div>
              </div>
            ))}
          </div>

          {/* Right Column: Coupons & Price Details */}
          <div className="lg:col-span-4 space-y-3">
            {/* Coupon Box */}
            <div className="bg-white p-4 rounded-xl border border-[#EAEAF2] shadow-2xs">
              <span className="text-xs font-bold text-[#353543] uppercase tracking-wider flex items-center gap-1.5 mb-2.5">
                <Tag className="w-4 h-4 text-[#9F2089]" />
                Apply Coupon
              </span>
              {activeCoupon ? (
                <div className="flex items-center justify-between bg-[#FDF4FA] p-3 rounded-lg border border-[#F3CBEB]">
                  <div>
                    <span className="text-xs font-bold text-[#9F2089] block">{activeCoupon}</span>
                    <span className="text-[11px] text-[#616173]">Saved ₹{couponDiscount} extra!</span>
                  </div>
                  <button
                    onClick={removeCoupon}
                    className="text-xs text-[#ED3843] font-semibold hover:underline cursor-pointer"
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
                    className="flex-1 px-3 py-2 border border-[#D5D5E0] rounded-lg text-xs uppercase text-[#353543] focus:outline-none focus:border-[#9F2089]"
                  />
                  <button
                    type="submit"
                    className="bg-[#9F2089] text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-[#570D48] transition cursor-pointer"
                  >
                    Apply
                  </button>
                </form>
              )}
              {couponMsg && (
                <p
                  className={`text-xs mt-2 font-medium ${
                    couponMsg.success ? "text-[#038D63]" : "text-[#ED3843]"
                  }`}
                >
                  {couponMsg.message}
                </p>
              )}
            </div>

            {/* Price Breakdown */}
            <div id="price-details" className="bg-white p-4 rounded-xl border border-[#EAEAF2] shadow-2xs">
              <h3 className="text-sm font-bold text-[#353543] pb-2.5 border-b border-[#EAEAF2]">
                Price Details ({cartCount} {cartCount === 1 ? "Item" : "Items"})
              </h3>
              <div className="space-y-2 py-3 text-xs border-b border-[#EAEAF2]">
                <div className="flex justify-between text-[#616173]">
                  <span>Total Product Price</span>
                  <span>+ ₹{totalMrp}</span>
                </div>
                <div className="flex justify-between text-[#038D63] font-medium">
                  <span>Total Discounts</span>
                  <span>- ₹{totalDiscount}</span>
                </div>
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-[#038D63] font-medium">
                    <span>Coupon Discount</span>
                    <span>- ₹{couponDiscount}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#616173]">
                  <span>Delivery Fee</span>
                  <span className={deliveryFee === 0 ? "text-[#038D63] font-semibold" : ""}>
                    {deliveryFee === 0 ? "FREE" : `+ ₹${deliveryFee}`}
                  </span>
                </div>
              </div>

              <div className="pt-3 flex justify-between items-baseline font-bold text-[#353543]">
                <span className="text-sm">Order Total</span>
                <span className="text-base">₹{totalPayable}</span>
              </div>

              {minOrderShortfall > 0 && (
                <div className="mt-3 bg-[#FFF8EB] text-[#9A5B00] border border-[#FFE1A8] text-[11px] font-semibold px-3 py-2 rounded-lg text-center">
                  Add ₹{minOrderShortfall} more to reach minimum order of ₹{storeConfig.checkout.minOrderAmount}
                </div>
              )}

              {totalDiscount + couponDiscount > 0 && (
                <div className="mt-3 bg-[#E8F8F2] text-[#038D63] text-[11px] font-semibold px-3 py-2 rounded-lg text-center">
                  Yay! Your total discount is ₹{totalDiscount + couponDiscount}
                </div>
              )}
            </div>

            {/* Reference Safety Banner */}
            <div className="bg-white rounded-xl border border-[#EAEAF2] overflow-hidden shadow-2xs">
              <div className="p-3 flex items-center gap-3 bg-[#F8FAFF]">
                <div className="w-10 h-10 rounded-full bg-[#EBF1FF] text-[#5585F8] flex items-center justify-center flex-shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="text-[11px] text-[#353543]">
                  <p className="font-bold">Your Safety, Our Priority</p>
                  <p className="text-[#616173]">
                    We make sure your package is safe at every point of contact.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Meesho App Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#EAEAF2] px-4 py-3 z-40 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div>
            <span className="text-base sm:text-lg font-extrabold text-[#353543] block leading-tight">
              ₹{totalPayable}
            </span>
            <a
              href="#price-details"
              className="text-[11px] font-bold text-[#9F2089] uppercase tracking-wide"
            >
              View Price Details
            </a>
          </div>
          <button
            disabled={minOrderShortfall > 0}
            onClick={() => router.push("/checkout")}
            className="bg-[#9F2089] hover:bg-[#570D48] text-white font-bold px-8 py-3 rounded-lg text-sm transition shadow-sm cursor-pointer disabled:opacity-50"
          >
            Continue
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
}
