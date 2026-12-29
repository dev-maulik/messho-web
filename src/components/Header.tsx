"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ShoppingCart, Heart, Store, X, ArrowLeft } from "lucide-react";
import MeeshoLogo from "./MeeshoLogo";
import { useCart } from "@/context/CartContext";

export default function Header() {
  const router = useRouter();
  const { cartCount, wishlist } = useCart();
  const [searchTerm, setSearchTerm] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      router.push(`/?search=${encodeURIComponent(searchTerm.trim())}`);
    } else {
      router.push("/");
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
      {/* Mobile-First Header Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
        {/* Left: Meesho Logo */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <MeeshoLogo size="sm" variant="badge" />
          <span className="hidden sm:inline-block font-extrabold text-xl text-[#540945]">
            meesho
          </span>
        </div>

        {/* Center / Search Bar */}
        <form
          onSubmit={handleSearch}
          className="flex-1 max-w-lg relative"
        >
          <div className="relative flex items-center">
            <span className="absolute left-3 text-gray-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search Winter Jacket, Saree..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-7 py-2 rounded-full bg-gray-100 border border-transparent text-xs focus:outline-none focus:bg-white focus:border-[#540945] text-gray-800 transition"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-2.5 text-gray-400 hover:text-gray-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </form>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
          {/* Wishlist Icon */}
          <Link
            href="/"
            className="p-1.5 text-gray-600 hover:text-[#540945] relative transition"
            title="Wishlist"
          >
            <Heart className="w-5 h-5" />
            {wishlist.length > 0 && (
              <span className="absolute top-0 right-0 bg-[#FFA800] text-black text-[9px] font-bold rounded-full h-3.5 w-3.5 flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </Link>

          {/* Cart Icon with badge */}
          <Link
            href="/cart"
            className="p-1.5 text-gray-600 hover:text-[#540945] relative transition"
            title="Cart"
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute top-0 right-0 bg-[#540945] text-white text-[9px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Supplier Dashboard Link */}
          <Link
            href="/dashboard"
            className="hidden md:flex items-center gap-1.5 text-xs font-semibold text-[#540945] bg-pink-50 hover:bg-pink-100 px-3 py-1.5 rounded-full transition"
          >
            <Store className="w-3.5 h-3.5" />
            <span>Supplier</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
