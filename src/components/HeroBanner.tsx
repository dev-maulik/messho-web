"use client";

import React from "react";
import Link from "next/link";
import { Truck, RotateCcw, Banknote, ShieldCheck } from "lucide-react";

const quickCategories = [
  {
    name: "Women Ethnic",
    image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=200&auto=format&fit=crop&q=80",
    query: "Women Ethnic",
  },
  {
    name: "Women Western",
    image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=200&auto=format&fit=crop&q=80",
    query: "Women Western",
  },
  {
    name: "Men Fashion",
    image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=200&auto=format&fit=crop&q=80",
    query: "Men",
  },
  {
    name: "Kids Corner",
    image: "https://images.unsplash.com/photo-1519457431-44ccd64a579b?w=200&auto=format&fit=crop&q=80",
    query: "Kids",
  },
  {
    name: "Home & Kitchen",
    image: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=200&auto=format&fit=crop&q=80",
    query: "Home & Kitchen",
  },
  {
    name: "Jewellery",
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=200&auto=format&fit=crop&q=80",
    query: "Jewellery & Accessories",
  },
  {
    name: "Electronics",
    image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=200&auto=format&fit=crop&q=80",
    query: "Electronics",
  },
];

export default function HeroBanner() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
      {/* Main Promo Banner */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-[#9F2089] via-[#BE1E82] to-[#D82384] text-white p-6 sm:p-10 shadow-md">
        <div className="max-w-xl">
          <span className="inline-block bg-white/20 backdrop-blur-xs text-white text-xs font-semibold px-3 py-1 rounded-full mb-3 uppercase tracking-wider">
            Meesho Maha Indian Savings
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Lowest Prices, <br /> Best Quality Shopping
          </h1>
          <p className="mt-2 text-sm sm:text-base text-pink-100 font-normal">
            50 Lakh+ styles at direct manufacturer wholesale prices. Free delivery on every order!
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/?category=Women+Ethnic"
              className="bg-white text-[#9F2089] hover:bg-pink-50 font-bold text-sm px-6 py-2.5 rounded-lg shadow-sm transition"
            >
              Shop Sarees & Kurtis
            </Link>
            <Link
              href="/dashboard"
              className="bg-black/30 hover:bg-black/40 text-white font-medium text-sm px-5 py-2.5 rounded-lg backdrop-blur-xs border border-white/20 transition"
            >
              Become a Supplier
            </Link>
          </div>
        </div>

        {/* Floating Trust Icons Bar inside banner */}
        <div className="mt-8 pt-6 border-t border-white/20 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-medium">
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-pink-200" />
            <span>Free Delivery Everywhere</span>
          </div>
          <div className="flex items-center gap-2">
            <Banknote className="w-4 h-4 text-pink-200" />
            <span>Cash on Delivery (COD)</span>
          </div>
          <div className="flex items-center gap-2">
            <RotateCcw className="w-4 h-4 text-pink-200" />
            <span>7 Days Easy Returns</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-pink-200" />
            <span>100% Safe Payments</span>
          </div>
        </div>
      </div>

      {/* Quick Category Avatars Row */}
      <div className="mt-8">
        <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4">
          Top Categories to Explore
        </h2>
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-3 sm:gap-4 text-center">
          {quickCategories.map((cat) => (
            <Link
              key={cat.name}
              href={`/?category=${encodeURIComponent(cat.query)}`}
              className="group flex flex-col items-center"
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden p-1 bg-white border-2 border-transparent group-hover:border-[#9F2089] shadow-xs group-hover:shadow-md transition">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full rounded-full object-cover group-hover:scale-105 transition duration-300"
                />
              </div>
              <span className="mt-2 text-xs font-medium text-gray-700 group-hover:text-[#9F2089] transition line-clamp-1">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
