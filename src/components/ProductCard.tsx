"use client";

import React from "react";
import Link from "next/link";
import { Star, Heart } from "lucide-react";
import { Product } from "@/types";
import { useCart } from "@/context/CartContext";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { wishlist, toggleWishlist } = useCart();
  const isWishlisted = wishlist.includes(product.id);

  return (
    <div className="group bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-200 flex flex-col justify-between relative">
      {/* Wishlist Button */}
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleWishlist(product.id);
        }}
        className="absolute top-2 right-2 z-10 p-1.5 rounded-full bg-white/90 backdrop-blur-xs shadow-xs hover:scale-110 transition text-gray-500 hover:text-red-500 cursor-pointer"
        title="Add to Wishlist"
      >
        <Heart
          className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
            isWishlisted ? "fill-red-500 text-red-500" : ""
          }`}
        />
      </button>

      {/* Special Category / Bestseller Badge */}
      {product.category === "Winter Collection" ? (
        <span className="absolute top-2 left-2 z-10 bg-[#540945] text-[#FFA800] text-[9px] font-black px-1.5 py-0.5 rounded shadow-xs uppercase tracking-wider">
          ❄️ Winter
        </span>
      ) : product.isBestSeller ? (
        <span className="absolute top-2 left-2 z-10 bg-orange-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow-xs uppercase tracking-wider">
          Hot
        </span>
      ) : null}

      {/* Image Container with Link */}
      <Link href={`/product/${product.id}`} className="block overflow-hidden bg-gray-50 relative aspect-[4/5]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
      </Link>

      {/* Product Content Details */}
      <div className="p-2 sm:p-3 flex-1 flex flex-col justify-between">
        <Link href={`/product/${product.id}`}>
          {/* Product Title */}
          <h3 className="text-[11px] sm:text-xs text-gray-700 font-medium line-clamp-1 hover:text-[#540945] transition">
            {product.name}
          </h3>

          {/* Pricing Row */}
          <div className="mt-1 flex items-baseline gap-1.5 flex-wrap">
            <span className="text-sm sm:text-base font-extrabold text-gray-900">
              ₹{product.price}
            </span>
            <span className="text-[10px] sm:text-xs text-gray-400 line-through">
              ₹{product.mrp}
            </span>
            <span className="text-[10px] sm:text-xs font-bold text-emerald-600">
              {product.discount}% off
            </span>
          </div>

          {/* Delivery & Rating Row */}
          <div className="mt-1.5 flex items-center justify-between gap-1">
            <span className="inline-block bg-gray-100 text-gray-600 text-[9px] sm:text-[10px] font-medium px-1.5 py-0.5 rounded">
              Free Delivery
            </span>

            {/* Meesho Green Rating Badge */}
            <div className="inline-flex items-center gap-0.5 bg-emerald-700 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
              <span>{product.rating}</span>
              <Star className="w-2.5 h-2.5 fill-current" />
            </div>
          </div>

          {/* Rating Count */}
          <p className="mt-1 text-[10px] text-gray-400 truncate">
            {product.ratingCount.toLocaleString()} Reviews
          </p>
        </Link>
      </div>
    </div>
  );
}
