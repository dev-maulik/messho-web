"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Star, Heart, ChevronsRight } from "lucide-react";
import { Product } from "@/types";
import { useCart } from "@/context/CartContext";
import OfferTimer from "./OfferTimer";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const { wishlist, toggleWishlist, addToCart } = useCart();
  const isWishlisted = wishlist.includes(product.id);

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, product.sizes[0] || "Free Size", 1);
    router.push("/checkout");
  };

  return (
    <div className="group bg-[#FDFDFD] border border-[#CCC6] border-b-2 overflow-hidden flex flex-col justify-between relative">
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
          className={`w-3.5 h-3.5 ${
            isWishlisted ? "fill-[#ED3843] text-[#ED3843]" : ""
          }`}
        />
      </button>

      {/* Square 1:1 Image Container + Blinking Best Seller Badge */}
      <Link
        href={`/product/${product.id}`}
        className="block overflow-hidden bg-white relative aspect-square rounded-t-[6px]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        {product.isBestSeller && (
          <span className="meesho-blinker absolute top-2 left-1/2 -translate-x-1/2 bg-[#570B47] text-white text-[10px] font-semibold px-2 py-0.5 rounded-[3px] whitespace-nowrap shadow-xs">
            Best Seller
          </span>
        )}
      </Link>

      {/* Product Details */}
      <div className="p-2.5 flex-1 flex flex-col justify-between gap-2">
        <Link href={`/product/${product.id}`} className="block space-y-1.5">
          {/* Truncated Product Name */}
          <h3 className="text-[11px] leading-[13px] text-[#8B8BA3] font-semibold truncate">
            {product.name}
          </h3>

          {/* Pricing Row */}
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-[15px] font-bold text-[#353543]">
              ₹{product.price}
            </span>
            <span className="text-[11px] text-[#8B8BA3] line-through">
              ₹{product.mrp}
            </span>
            <span className="text-[11px] font-semibold text-[#353543]">
              {product.discount}% off
            </span>
          </div>

          {/* Centered Offer Timer Pill */}
          <div className="flex justify-center pt-0.5">
            <OfferTimer compact />
          </div>
        </Link>

        {/* Yellow Buy Now Button (Reference Site Style) */}
        <button
          type="button"
          onClick={handleBuyNow}
          disabled={!product.inStock}
          className="w-full h-9 bg-[#FFC200] hover:bg-[#f2b800] text-black font-bold text-xs rounded-[3px] border border-[#FFC200] flex items-center justify-center gap-1 transition cursor-pointer disabled:opacity-50"
        >
          <ChevronsRight className="w-4 h-4 stroke-[2.5]" />
          <span>{product.inStock ? "Buy Now" : "Out of Stock"}</span>
        </button>

        {/* Bottom Rating Pill + Free Delivery */}
        <Link
          href={`/product/${product.id}`}
          className="flex items-center justify-between gap-1 pt-0.5"
        >
          <div className="flex items-center gap-1">
            <span className="inline-flex items-center gap-0.5 bg-[#038D63] text-white text-[11px] font-semibold px-1.5 py-0.5 rounded-2xl">
              <span>{product.rating}</span>
              <Star className="w-2.5 h-2.5 fill-current" />
            </span>
            <span className="text-[10px] text-[#8B8BA3]">
              ({product.ratingCount.toLocaleString()})
            </span>
          </div>
          <span className="text-[10px] font-semibold text-[#616173] whitespace-nowrap">
            {product.deliveryFee === 0 ? "Free Delivery" : `+₹${product.deliveryFee}`}
          </span>
        </Link>
      </div>
    </div>
  );
}
