"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ShoppingCart, Heart, X, Menu } from "lucide-react";
import { useCart } from "@/context/CartContext";
import CartDrawer from "./CartDrawer";

export default function Header() {
  const router = useRouter();
  const { cartCount, wishlist, storeConfig } = useCart();
  const [searchTerm, setSearchTerm] = useState("");
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      router.push(`/?search=${encodeURIComponent(searchTerm.trim())}`);
    } else {
      router.push("/");
    }
  };

  return (
    <>
    <header className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-2xs h-[96px] md:h-[58px] flex flex-col justify-between">
      {/* Row 1: App-style Top Bar (Hamburger + Text-Only "meesho" + Heart + Cart) */}
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-2.5 pb-1.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <button
            type="button"
            className="p-1 text-[#333333]"
            aria-label="Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link
            href="/"
            className="font-extrabold text-xl sm:text-2xl text-[#570D48] tracking-tight leading-none"
          >
            {storeConfig.storeName || "meesho"}
          </Link>
        </div>

        {/* Desktop Search Bar */}
        <form
          onSubmit={handleSearch}
          className="flex-1 max-w-xl relative hidden md:block"
        >
          <div className="flex items-center rounded-lg border border-[#EAEAF2] bg-[#F8F8FA] overflow-hidden focus-within:bg-white focus-within:border-[#9F2089] transition">
            <span className="pl-3 text-[#ADADC4]">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search for products, brands and more"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 px-2.5 py-2 bg-transparent text-xs focus:outline-none text-[#353543]"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="px-2 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="submit"
              className="bg-[#9F2089] hover:bg-[#570D48] text-white text-xs font-bold px-4 py-2 transition cursor-pointer"
            >
              Search
            </button>
          </div>
        </form>

        {/* Right Action Icons (Heart #ED3843 + Magenta Cart #9F2089) */}
        <div className="flex items-center gap-2.5 sm:gap-4 flex-shrink-0">
          <Link
            href="/wishlist"
            className="p-1.5 text-[#ED3843] relative transition"
            title="Wishlist"
            aria-label="Wishlist"
          >
            <Heart className="w-5 h-5 fill-[#ED3843] text-[#ED3843]" />
            {wishlist.length > 0 && (
              <span className="absolute top-0 right-0 bg-[#570D48] text-white text-[9px] font-bold rounded-full h-3.5 w-3.5 flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            className="p-1.5 text-[#9F2089] relative transition cursor-pointer"
            title="Cart"
            aria-label="Cart"
          >
            <ShoppingCart className="w-5 h-5 text-[#9F2089]" />
            {cartCount > 0 && (
              <span className="absolute top-0 right-0 bg-[#9F2089] text-white text-[9px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Row 2 (Mobile): Search Input + Docked Magenta Search Button */}
      <div className="px-3 pb-2.5 md:hidden">
        <form
          onSubmit={handleSearch}
          className="flex items-center rounded-lg border border-[#EAEAF2] bg-[#F8F8FA] overflow-hidden focus-within:bg-white focus-within:border-[#9F2089]"
        >
          <span className="pl-3 text-[#ADADC4]">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search for products, brands and more"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-2.5 py-2 bg-transparent text-xs focus:outline-none text-[#353543]"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="px-1.5 text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="submit"
            className="bg-[#9F2089] active:bg-[#570D48] text-white text-xs font-bold px-3.5 py-2 flex-shrink-0 cursor-pointer"
          >
            Search
          </button>
        </form>
      </div>
    </header>
    <CartDrawer isOpen={cartDrawerOpen} onClose={() => setCartDrawerOpen(false)} />
    </>
  );
}
