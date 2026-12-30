"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  ShoppingCart,
  Heart,
  X,
  Menu,
  Package,
  Home,
  Grid,
  Settings,
  ChevronRight,
} from "lucide-react";
import MeeshoLogo from "./MeeshoLogo";
import { useCart } from "@/context/CartContext";

export default function Header() {
  const router = useRouter();
  const { cartCount, wishlist, storeConfig } = useCart();
  const [searchTerm, setSearchTerm] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const activeCategories = [...storeConfig.categories]
    .filter((c) => c.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);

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
        {/* Row 1: App-style Top Bar */}
        <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-2.5 pb-1.5 flex items-center justify-between gap-3">
          {/* Left: Hamburger + Meesho Logo */}
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="p-1 text-[#333333] hover:text-[#570D48] transition cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <MeeshoLogo size="sm" variant="badge" />
            <div className="leading-tight">
              <span className="font-extrabold text-base sm:text-xl text-[#570D48] block tracking-tight">
                {storeConfig.storeName || "meesho"}
              </span>
              <span className="text-[10px] text-[#8B8BA3] font-medium hidden sm:block">
                {storeConfig.storeSubtitle || "Winter Collection"}
              </span>
            </div>
          </div>

          {/* Desktop Search Bar */}
          <form
            onSubmit={handleSearch}
            className="flex-1 max-w-xl relative hidden md:block"
          >
            <div className="relative flex items-center">
              <span className="absolute left-3.5 text-[#ADADC4]">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Search for Jackets, Hoodies, Shawls, etc."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-10 py-2 rounded-lg bg-[#F8F8FA] border border-[#EAEAF2] text-xs focus:outline-none focus:bg-white focus:border-[#9F2089] text-[#353543] transition"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </form>

          {/* Right Action Icons (Exact Reference Heart #ED3843 + Magenta Cart #9F2089) */}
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

            <Link
              href="/cart"
              className="p-1.5 text-[#9F2089] relative transition"
              title="Cart"
              aria-label="Cart"
            >
              <ShoppingCart className="w-5 h-5 text-[#9F2089]" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 bg-[#9F2089] text-white text-[9px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Row 2 (Mobile): Clean Search Input */}
        <div className="px-3 pb-2.5 md:hidden">
          <form onSubmit={handleSearch} className="relative flex items-center">
            <span className="absolute left-3 text-[#ADADC4]">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search for Sarees, Kurtis, Jackets, etc."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-9 py-2 rounded-lg bg-[#F8F8FA] border border-[#EAEAF2] text-xs focus:outline-none focus:bg-white focus:border-[#9F2089] text-[#353543]"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-3 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </form>
        </div>
      </header>

      {/* Slide-out Navigation Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-72 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#570D48] text-white p-4 flex items-center justify-between">
              <div>
                <p className="text-base font-extrabold tracking-tight">
                  {storeConfig.storeName || "meesho"}
                </p>
                <p className="text-[11px] text-pink-200">
                  {storeConfig.storeSubtitle || "Winter Collection"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1 rounded-full hover:bg-white/10 cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-1 text-xs">
              <Link
                href="/"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg font-semibold text-gray-800 hover:bg-[#FDF4FA] hover:text-[#570D48]"
              >
                <Home className="w-4 h-4 text-[#9F2089]" />
                <span>Home</span>
              </Link>
              <Link
                href="/categories"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg font-semibold text-gray-800 hover:bg-[#FDF4FA] hover:text-[#570D48]"
              >
                <Grid className="w-4 h-4 text-[#9F2089]" />
                <span>All Categories</span>
              </Link>
              <Link
                href="/orders"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg font-semibold text-gray-800 hover:bg-[#FDF4FA] hover:text-[#570D48]"
              >
                <Package className="w-4 h-4 text-[#9F2089]" />
                <span>My Orders</span>
              </Link>
              <Link
                href="/wishlist"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg font-semibold text-gray-800 hover:bg-[#FDF4FA] hover:text-[#570D48]"
              >
                <Heart className="w-4 h-4 text-[#ED3843]" />
                <span>Wishlist ({wishlist.length})</span>
              </Link>
              <Link
                href="/cart"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg font-semibold text-gray-800 hover:bg-[#FDF4FA] hover:text-[#570D48]"
              >
                <ShoppingCart className="w-4 h-4 text-[#9F2089]" />
                <span>Cart ({cartCount})</span>
              </Link>

              <div className="pt-3 pb-1 px-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Shop Categories
              </div>
              {activeCategories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/?category=${encodeURIComponent(cat.name)}`}
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center justify-between px-3 py-2 rounded-lg text-gray-700 hover:bg-[#FDF4FA] hover:text-[#570D48]"
                >
                  <span className="truncate font-medium">{cat.name}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                </Link>
              ))}

              <div className="pt-3 mt-2 border-t border-gray-100">
                <Link
                  href="/admin"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg font-bold text-[#570D48] bg-[#FDF4FA]"
                >
                  <Settings className="w-4 h-4" />
                  <span>Admin Panel</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
