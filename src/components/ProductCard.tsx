"use client";

import React from "react";
import Link from "next/link";
import { Star, Heart, Flame } from "lucide-react";
import { Product } from "@/types";
import { useCart } from "@/context/CartContext";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { wishlist, toggleWishlist } = useCart();
  const isWishlisted = wishlist.includes(product.id);

  return (
    <div className="group bg-white border border-gray-200 overflow-hidden flex flex-col justify-between relative">
      {/* Wishlist Button */}
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleWishlist(product.id);
        }}
        className="absolute top-2 right-2 z-10 p-1.5 rounded-full bg-white/95 border border-gray-100 shadow-xs hover:scale-110 transition text-gray-500 hover:text-red-500 cursor-pointer"
        title="Add to Wishlist"
        aria-label="Add to Wishlist"
      >
        <Heart
          className={`w-4 h-4 ${
            isWishlisted ? "fill-red-500 text-red-500" : ""
          }`}
        />
      </button>

      {/* Image Container */}
      <Link
        href={`/product/${product.id}`}
        className="block overflow-hidden bg-gray-50 relative aspect-[4/5]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
      </Link>

      {/* Product Content Details (Exact Meesho App Card Layout) */}
      <div className="p-2.5 flex-1 flex flex-col justify-between">
        <Link href={`/product/${product.id}`}>
          {/* Product Title */}
          <h3 className="text-xs text-gray-600 font-normal line-clamp-1">
            {product.name}
          </h3>

          {/* Pricing Row + UPI Tag */}
          <div className="mt-1 flex items-center justify-between gap-1">
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="text-base font-extrabold text-gray-900">
                ₹{product.price}
              </span>
              <span className="text-[11px] text-gray-400 line-through">
                ₹{product.mrp}
              </span>
              <span className="text-[11px] font-bold text-emerald-700">
                {product.discount}% off
              </span>
            </div>
            <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[9px] font-bold px-1.5 py-0.5 rounded flex-shrink-0">
              UPI
            </span>
          </div>

          {/* Free Delivery */}
          <p className="mt-1 text-[11px] text-gray-500">Free Delivery</p>

          {/* Meesho Green Rating Pill + Sold Count */}
          <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
            <div className="inline-flex items-center gap-0.5 bg-emerald-700 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
              <span>{product.rating}</span>
              <Star className="w-2.5 h-2.5 fill-current" />
            </div>
            <span className="text-[10px] text-gray-400">
              ({product.ratingCount.toLocaleString()})
            </span>
            {product.isBestSeller && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-gray-600">
                <Flame className="w-3 h-3 text-orange-500 fill-orange-500" />
                5000+ sold
              </span>
            )}
          </div>
        </Link>
      </div>
    </div>
  );
}
