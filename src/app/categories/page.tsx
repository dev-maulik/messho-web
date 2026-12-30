"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import CartDrawer from "@/components/CartDrawer";
import { useCart } from "@/context/CartContext";
import { ArrowLeft, Heart, ShoppingCart, X, ArrowRight } from "lucide-react";

export default function CategoriesPage() {
  const router = useRouter();
  const { products, cartCount, wishlist, storeConfig } = useCart();

  const activeCategories = useMemo(
    () =>
      [...storeConfig.categories]
        .filter((c) => c.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [storeConfig.categories]
  );

  const [selectedCategoryName, setSelectedCategoryName] = useState<string>("");
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const currentCategory = useMemo(() => {
    const found = activeCategories.find((c) => c.name === selectedCategoryName);
    return found || activeCategories[0] || null;
  }, [activeCategories, selectedCategoryName]);

  const categoryProducts = useMemo(() => {
    if (!currentCategory) return products;
    const matched = products.filter((p) => p.category === currentCategory.name);
    return matched.length > 0 ? matched : products;
  }, [products, currentCategory]);

  return (
    <div className="min-h-screen flex flex-col bg-white pb-16 md:pb-0">
      {/* Top Bar: < meesho + Heart + Cart */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#EAEAF2] px-3 sm:px-6 py-2.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => router.back()}
              className="p-1 text-[#353543] hover:text-[#9F2089] cursor-pointer"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <Link
              href="/"
              className="text-lg font-extrabold text-[#353543] tracking-tight"
            >
              {storeConfig.storeName || "meesho"}
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/wishlist"
              className="p-1 text-[#ED3843] relative"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5 fill-[#ED3843] text-[#ED3843]" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#570D48] text-white text-[9px] font-bold rounded-full h-3.5 w-3.5 flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="p-1 text-[#9F2089] relative cursor-pointer"
              aria-label="Cart"
            >
              <ShoppingCart className="w-5 h-5 text-[#9F2089]" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#9F2089] text-white text-[9px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Subheader: x Shop by Categories */}
      <div className="bg-[#FAFAFC] border-b border-[#EAEAF2] px-3 sm:px-6 py-2.5 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => router.push("/")}
          className="text-[#353543] hover:text-[#9F2089] cursor-pointer"
          aria-label="Close categories"
        >
          <X className="w-4 h-4" />
        </button>
        <span className="text-xs sm:text-sm font-semibold text-[#353543]">
          Shop by Categories
        </span>
      </div>

      {/* Split-Pane Layout matching screenshot */}
      <div className="flex flex-1 max-w-7xl w-full mx-auto overflow-hidden">
        {/* Left Sidebar Category Rail */}
        <aside className="w-[86px] sm:w-[160px] bg-[#F7F7FA] border-r border-[#EAEAF2] overflow-y-auto flex-shrink-0">
          {activeCategories.map((cat) => {
            const isSelected = currentCategory?.id === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategoryName(cat.name)}
                className={`w-full py-3 px-1.5 sm:px-3 flex flex-col items-center text-center gap-1 border-b border-[#EAEAF2] relative transition cursor-pointer ${
                  isSelected
                    ? "bg-white text-[#9F2089] font-bold"
                    : "text-[#616173] hover:bg-white/60 font-medium"
                }`}
              >
                {isSelected && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-[#9F2089] rounded-r-full" />
                )}
                <div
                  className={`w-12 h-12 rounded-full p-0.5 overflow-hidden border ${
                    isSelected ? "border-[#9F2089]" : "border-[#EAEAF2] bg-white"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                </div>
                <span className="text-[10px] sm:text-xs leading-tight line-clamp-2">
                  {cat.label || cat.name}
                </span>
              </button>
            );
          })}
        </aside>

        {/* Right Product Grid Pane */}
        <main className="flex-1 bg-white p-3 sm:p-5 overflow-y-auto">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-xs sm:text-sm font-bold text-[#353543]">
              {currentCategory?.name || "All Categories"}
            </h1>
            {currentCategory && (
              <Link
                href={`/?category=${encodeURIComponent(currentCategory.name)}`}
                className="text-[11px] sm:text-xs font-bold text-[#9F2089] inline-flex items-center gap-1 hover:underline"
              >
                <span>View All</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            )}
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5 sm:gap-4">
            {categoryProducts.map((item) => (
              <Link
                key={item.id}
                href={`/product/${item.id}`}
                className="group flex flex-col items-center text-center"
              >
                <div className="w-full aspect-square rounded-lg border border-[#EAEAF2] bg-[#FAFAFC] overflow-hidden mb-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.images[0]}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </div>
                <p className="text-[10px] sm:text-xs text-[#616173] line-clamp-1 w-full">
                  {item.name}
                </p>
                <span className="text-[11px] sm:text-xs font-bold text-[#353543] mt-0.5">
                  ₹{item.price}
                </span>
              </Link>
            ))}
          </div>
        </main>
      </div>

      <CartDrawer isOpen={cartDrawerOpen} onClose={() => setCartDrawerOpen(false)} />
      <BottomNav />
    </div>
  );
}
