"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Package, HelpCircle, Smile } from "lucide-react";
import { useCart } from "@/context/CartContext";

export default function BottomNav() {
  const pathname = usePathname();
  const { orders } = useCart();

  const confirmedOrdersCount = orders.filter(
    (o) => o.paymentStatus === "PAID" || o.paymentStatus === "COD"
  ).length;

  const isHome = pathname === "/";
  const isCategories = pathname === "/categories";
  const isOrders = pathname === "/orders" || pathname === "/order-success";
  const isHelp = pathname === "/help";
  const isAccount = pathname === "/account";

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-[#EAEAF2] z-50 px-1 py-1.5 shadow-[0_-2px_10px_rgba(0,0,0,0.06)]">
      <div className="grid grid-cols-5 max-w-md mx-auto">
        {/* 1. Home (Pink Meesho 'm' App Icon) */}
        <Link
          href="/"
          className={`flex flex-col items-center justify-center py-0.5 transition ${
            isHome ? "text-[#9F2089]" : "text-[#616173]"
          }`}
        >
          <div className="w-6 h-6 flex items-center justify-center">
            {isHome ? (
              <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
                <rect x="2" y="2" width="20" height="20" rx="5" fill="#9F2089" />
                <path
                  d="M6.8 16V10.8C6.8 9.4 7.8 8.4 9.1 8.4C10.4 8.4 11.4 9.4 11.4 10.8V16M11.4 10.8C11.4 9.4 12.4 8.4 13.7 8.4C15 8.4 16 9.4 16 10.8V16"
                  stroke="#FFA800"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="3" y="3" width="18" height="18" rx="4" />
                <path d="M7.5 15.5V11C7.5 9.9 8.3 9 9.4 9C10.5 9 11.3 9.9 11.3 11V15.5M11.3 11C11.3 9.9 12.1 9 13.2 9C14.3 9 15.1 9.9 15.1 11V15.5" strokeLinecap="round" />
              </svg>
            )}
          </div>
          <span className={`text-[10px] mt-0.5 ${isHome ? "font-bold text-[#9F2089]" : "font-medium"}`}>
            Home
          </span>
        </Link>

        {/* 2. Categories (T-shirt / Apparel Categories Icon) */}
        <Link
          href="/categories"
          className={`flex flex-col items-center justify-center py-0.5 transition ${
            isCategories ? "text-[#9F2089]" : "text-[#616173]"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={isCategories ? "2.1" : "1.7"}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z" />
          </svg>
          <span className={`text-[10px] mt-0.5 ${isCategories ? "font-bold text-[#9F2089]" : "font-medium"}`}>
            Categories
          </span>
        </Link>

        {/* 3. My Orders */}
        <Link
          href="/orders"
          className={`flex flex-col items-center justify-center py-0.5 relative ${
            isOrders ? "text-[#9F2089]" : "text-[#616173]"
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
            My Orders
          </span>
        </Link>

        {/* 4. Help */}
        <Link
          href="/help"
          className={`flex flex-col items-center justify-center py-0.5 transition ${
            isHelp ? "text-[#9F2089]" : "text-[#616173]"
          }`}
        >
          <HelpCircle className={`w-5 h-5 ${isHelp ? "stroke-[2.2]" : "stroke-[1.7]"}`} />
          <span className={`text-[10px] mt-0.5 ${isHelp ? "font-bold text-[#9F2089]" : "font-medium"}`}>
            Help
          </span>
        </Link>

        {/* 5. Account */}
        <Link
          href="/account"
          className={`flex flex-col items-center justify-center py-0.5 transition ${
            isAccount ? "text-[#9F2089]" : "text-[#616173]"
          }`}
        >
          <Smile className={`w-5 h-5 ${isAccount ? "stroke-[2.2]" : "stroke-[1.7]"}`} />
          <span className={`text-[10px] mt-0.5 ${isAccount ? "font-bold text-[#9F2089]" : "font-medium"}`}>
            Account
          </span>
        </Link>
      </div>
    </div>
  );
}
