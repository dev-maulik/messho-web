"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Grid, Package, ShoppingCart } from "lucide-react";
import { useCart } from "@/context/CartContext";

export default function BottomNav() {
  const pathname = usePathname();
  const { cartCount, orders } = useCart();

  const confirmedOrdersCount = orders.filter(
    (o) => o.paymentStatus === "PAID" || o.paymentStatus === "COD"
  ).length;

  const isHome = pathname === "/";
  const isCategories = pathname === "/categories";
  const isOrders = pathname === "/orders" || pathname === "/order-success";
  const isCart = pathname === "/cart";

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 px-2 py-1.5 shadow-[0_-2px_10px_rgba(0,0,0,0.06)]">
      <div className="grid grid-cols-4 max-w-md mx-auto">
        {/* 1. Home (Meesho House Icon) */}
        <Link
          href="/"
          className={`flex flex-col items-center justify-center py-0.5 transition ${
            isHome ? "text-[#9F2089]" : "text-gray-500"
          }`}
        >
          <div className="w-6 h-6 flex items-center justify-center">
            {isHome ? (
              <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
                <path
                  d="M3 10.5L12 3L21 10.5V20C21 20.55 20.55 21 20 21H4C3.45 21 3 20.55 3 20V10.5Z"
                  fill="#9F2089"
                />
                <path
                  d="M8.5 17V13C8.5 11.9 9.3 11 10.3 11C11.3 11 12 11.9 12 13V17M12 13C12 11.9 12.8 11 13.8 11C14.8 11 15.5 11.9 15.5 13V17"
                  stroke="#FFA800"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M3 10.5L12 3L21 10.5V20C21 20.55 20.55 21 20 21H4C3.45 21 3 20.55 3 20V10.5Z" />
              </svg>
            )}
          </div>
          <span className={`text-[10px] mt-0.5 ${isHome ? "font-bold text-[#9F2089]" : "font-medium"}`}>
            Home
          </span>
        </Link>

        {/* 2. Categories */}
        <Link
          href="/categories"
          className={`flex flex-col items-center justify-center py-0.5 transition ${
            isCategories ? "text-[#9F2089]" : "text-gray-500"
          }`}
        >
          <Grid className={`w-5 h-5 ${isCategories ? "stroke-[2.2]" : "stroke-[1.7]"}`} />
          <span className={`text-[10px] mt-0.5 ${isCategories ? "font-bold text-[#9F2089]" : "font-medium"}`}>
            Categories
          </span>
        </Link>

        {/* 3. Orders */}
        <Link
          href="/orders"
          className={`flex flex-col items-center justify-center py-0.5 relative ${
            isOrders ? "text-[#9F2089]" : "text-gray-500"
          }`}
        >
          <div className="relative">
            <Package className={`w-5 h-5 ${isOrders ? "stroke-[2.2]" : "stroke-[1.7]"}`} />
            {confirmedOrdersCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-[#9F2089] text-white text-[9px] font-bold rounded-full h-3.5 w-3.5 flex items-center justify-center">
                {confirmedOrdersCount}
              </span>
            )}
          </div>
          <span className={`text-[10px] mt-0.5 ${isOrders ? "font-bold text-[#9F2089]" : "font-medium"}`}>
            Orders
          </span>
        </Link>

        {/* 4. Cart */}
        <Link
          href="/cart"
          className={`flex flex-col items-center justify-center py-0.5 relative ${
            isCart ? "text-[#9F2089]" : "text-gray-500"
          }`}
        >
          <div className="relative">
            <ShoppingCart className={`w-5 h-5 ${isCart ? "stroke-[2.2]" : "stroke-[1.7]"}`} />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-[#9F2089] text-white text-[9px] font-bold rounded-full h-3.5 w-3.5 flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </div>
          <span className={`text-[10px] mt-0.5 ${isCart ? "font-bold text-[#9F2089]" : "font-medium"}`}>
            Cart
          </span>
        </Link>
      </div>
    </div>
  );
}
