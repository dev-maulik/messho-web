"use client";

import React from "react";
import Link from "next/link";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import { useCart } from "@/context/CartContext";
import { Heart, ShoppingCart, ChevronRight } from "lucide-react";

const winterCategories = [
  {
    name: "Jackets & Coats",
    subtitle: "Puffer, Windproof & Kids Jackets",
    image: "https://images.unsplash.com/photo-1544923246-77307dd654cb?w=300&auto=format&fit=crop&q=80",
  },
  {
    name: "Hoodies & Sweatshirts",
    subtitle: "Oversized Fleece Hoodies",
    image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=300&auto=format&fit=crop&q=80",
  },
  {
    name: "Shawls & Stoles",
    subtitle: "Kashmiri Pashmina & Woolen Kurtis",
    image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=300&auto=format&fit=crop&q=80",
  },
  {
    name: "Sweaters & Cardigans",
    subtitle: "Cable Knit & Turtle Neck Sweaters",
    image: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=300&auto=format&fit=crop&q=80",
  },
  {
    name: "Blankets & Quilts",
    subtitle: "Korean Mink Blankets & Comforters",
    image: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=300&auto=format&fit=crop&q=80",
  },
  {
    name: "Thermal Wear",
    subtitle: "Warm Ribbed Innerwear Sets",
    image: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=300&auto=format&fit=crop&q=80",
  },
  {
    name: "Winter Footwear",
    subtitle: "Fur Lined Ankle & Snow Boots",
    image: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=300&auto=format&fit=crop&q=80",
  },
  {
    name: "Caps & Gloves",
    subtitle: "Beanie Mufflers & Touchscreen Gloves",
    image: "https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?w=300&auto=format&fit=crop&q=80",
  },
];

export default function CategoriesPage() {
  const { products, cartCount, wishlist } = useCart();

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
          Winter Collection Categories
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {winterCategories.map((cat) => {
            const count = products.filter((p) => p.category === cat.name).length;
            return (
              <Link
                key={cat.name}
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
