"use client";

import React from "react";
import Link from "next/link";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import { useCart } from "@/context/CartContext";
import { Heart, ShoppingCart, ChevronRight } from "lucide-react";

export default function CategoriesPage() {
  const { products, cartCount, wishlist, storeConfig } = useCart();

  const activeCategories = [...storeConfig.categories]
    .filter((c) => c.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F7] pb-20 md:pb-0">
      {/* App-style Top Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 px-3 sm:px-6 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <h1 className="text-sm sm:text-base font-bold text-gray-900 uppercase tracking-wide">
            CATEGORIES
          </h1>
          <div className="flex items-center gap-3">
            <Link href="/wishlist" className="p-1 text-gray-700 relative" aria-label="Wishlist">
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#FFA800] text-black text-[9px] font-bold rounded-full h-3.5 w-3.5 flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <Link href="/cart" className="p-1 text-gray-700 relative" aria-label="Cart">
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#9F2089] text-white text-[9px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-3 sm:px-6 py-4 flex-1 w-full">
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
          {storeConfig.storeSubtitle || "Winter Collection"} Categories
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {activeCategories.map((cat) => {
            const count = products.filter((p) => p.category === cat.name).length;
            return (
              <Link
                key={cat.id}
                href={`/?category=${encodeURIComponent(cat.name)}`}
                className="bg-white rounded-xl border border-gray-200 p-3 flex items-center gap-3.5 shadow-2xs hover:border-[#9F2089]/50 transition"
              >
                <div className="w-16 h-16 rounded-full bg-[#EEF2FB] p-1 flex-shrink-0 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-sm font-bold text-gray-900 truncate">{cat.name}</h2>
                  <p className="text-[11px] text-gray-500 truncate mt-0.5">{cat.subtitle}</p>
                  <span className="inline-block mt-1 text-[10px] font-semibold text-[#9F2089] bg-[#FDF4FA] px-2 py-0.5 rounded-full">
                    {count} {count === 1 ? "Product" : "Products"}
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
              </Link>
            );
          })}
        </div>
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
