"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ShoppingCart, Heart, Store, X, MapPin, Mic, Camera, ChevronDown } from "lucide-react";
import MeeshoLogo from "./MeeshoLogo";
import { useCart } from "@/context/CartContext";

export default function Header() {
  const router = useRouter();
  const { cartCount, wishlist, selectedAddress } = useCart();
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
    <header className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-2xs">
      {/* Row 1: App-style Top Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-2.5 pb-1.5 flex items-center justify-between gap-3">
        {/* Left: Meesho Logo + Hello User */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <MeeshoLogo size="sm" variant="badge" />
          <div className="leading-tight">
            <span className="font-extrabold text-base sm:text-xl text-[#540945] block tracking-tight">
              meesho
            </span>
            <span className="text-[10px] text-gray-500 font-medium hidden sm:block">
              Winter Collection
            </span>
          </div>
        </div>

        {/* Desktop Search Bar */}
        <form
          onSubmit={handleSearch}
          className="flex-1 max-w-xl relative hidden md:block"
        >
          <div className="relative flex items-center">
            <span className="absolute left-3.5 text-gray-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search by Keyword or Product ID (e.g. Jacket, Shawl)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-16 py-2 rounded-full bg-gray-100 border border-transparent text-xs focus:outline-none focus:bg-white focus:border-[#540945] text-gray-800 transition"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-10 text-gray-400 hover:text-gray-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <Mic className="w-4 h-4 text-gray-400 absolute right-3.5 pointer-events-none" />
          </div>
        </form>

        {/* Right Action Icons */}
        <div className="flex items-center gap-2.5 sm:gap-4 flex-shrink-0">
          <Link
            href="/"
            className="p-1.5 text-gray-700 hover:text-[#540945] relative transition"
            title="Wishlist"
          >
            <Heart className="w-5 h-5" />
            {wishlist.length > 0 && (
              <span className="absolute top-0 right-0 bg-[#FFA800] text-black text-[9px] font-bold rounded-full h-3.5 w-3.5 flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            className="p-1.5 text-gray-700 hover:text-[#540945] relative transition"
            title="Cart"
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute top-0 right-0 bg-[#540945] text-white text-[9px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>

          <Link
            href="/dashboard"
            className="hidden md:flex items-center gap-1.5 text-xs font-semibold text-[#540945] bg-pink-50 hover:bg-pink-100 px-3 py-1.5 rounded-full transition"
          >
            <Store className="w-3.5 h-3.5" />
            <span>Supplier</span>
          </Link>
        </div>
      </div>

      {/* Row 2 (Mobile): App-like Rounded Search Bar */}
      <div className="px-3 pb-2 md:hidden">
        <form onSubmit={handleSearch} className="relative flex items-center">
          <span className="absolute left-3 text-gray-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search by Keyword or Product ID"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-16 py-2 rounded-full bg-gray-100 border border-gray-200 text-xs focus:outline-none focus:bg-white focus:border-[#540945] text-gray-800"
          />
          {searchTerm ? (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="absolute right-10 text-gray-400 hover:text-gray-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <div className="absolute right-3 flex items-center gap-2 text-gray-400 pointer-events-none">
              <Mic className="w-3.5 h-3.5" />
              <Camera className="w-3.5 h-3.5" />
            </div>
          )}
        </form>
      </div>

      {/* Row 3: Meesho App Delivery Location Strip */}
      <Link
        href="/checkout"
        className="bg-[#FDF4FA] border-t border-pink-100/80 px-3 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between text-[11px] text-gray-700 hover:bg-pink-50 transition"
      >
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <div className="flex items-center gap-1.5 truncate">
            <MapPin className="w-3.5 h-3.5 text-[#540945] flex-shrink-0" />
            <span className="truncate">
              Delivering to{" "}
              <strong className="text-gray-900">
                {selectedAddress
                  ? `${selectedAddress.city} - ${selectedAddress.pincode}`
                  : "New Delhi - 110001"}
              </strong>
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />
          </div>
          <span className="text-[10px] font-bold text-[#540945] flex-shrink-0 ml-2">
            FREE Delivery
          </span>
        </div>
      </Link>
    </header>
  );
}
