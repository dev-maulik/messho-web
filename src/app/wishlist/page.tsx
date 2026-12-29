"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { useCart } from "@/context/CartContext";
import { ArrowLeft, Heart, ShoppingCart } from "lucide-react";

export default function WishlistPage() {
  const router = useRouter();
  const { products, wishlist, cartCount } = useCart();

  const favoriteProducts = useMemo(() => {
    return products.filter((p) => wishlist.includes(p.id));
  }, [products, wishlist]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F7] pb-20 md:pb-0">
      {/* App-style Top Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 px-3 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="p-1 text-gray-700 hover:text-[#540945] cursor-pointer"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-sm sm:text-base font-bold text-gray-900 uppercase leading-tight">
                MY WISHLIST
              </h1>
              <p className="text-[10px] text-gray-500">
                {favoriteProducts.length}{" "}
                {favoriteProducts.length === 1 ? "item" : "items"}
              </p>
            </div>
          </div>

          <Link
            href="/cart"
            className="p-1.5 text-gray-700 hover:text-[#540945] relative"
            aria-label="Cart"
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute top-0 right-0 bg-[#540945] text-white text-[9px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto w-full flex-1 bg-white sm:bg-transparent sm:px-6 sm:py-4">
        {favoriteProducts.length === 0 ? (
          <div className="mx-3 mt-6 bg-white rounded-2xl border border-gray-200 p-8 text-center shadow-2xs max-w-md sm:mx-auto">
            <div className="w-16 h-16 bg-pink-50 text-[#9F2089] rounded-full flex items-center justify-center mx-auto mb-3">
              <Heart className="w-8 h-8" />
            </div>
            <h2 className="text-base font-bold text-gray-900">Your Wishlist is Empty</h2>
            <p className="text-xs text-gray-500 mt-1">
              Tap the heart icon on any product to save your favorite items here!
            </p>
            <Link
              href="/"
              className="mt-5 inline-block bg-[#540945] hover:bg-[#3D0632] text-white font-bold px-6 py-2.5 rounded-lg text-xs transition"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {favoriteProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
