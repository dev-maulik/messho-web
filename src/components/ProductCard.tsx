"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Star, Heart, ChevronsRight, ShieldCheck } from "lucide-react";
import { Product } from "@/types";
import { useCart } from "@/context/CartContext";
import OfferTimer from "./OfferTimer";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const { wishlist, toggleWishlist, addToCart } = useCart();
  const [isBuying, setIsBuying] = useState(false);
  const isWishlisted = wishlist.includes(product.id);

  useEffect(() => {
    router.prefetch("/checkout");
  }, [router]);

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isBuying || !product.inStock) return;
    setIsBuying(true);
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
        {product.isBestSeller ? (
          <span className="meesho-blinker absolute top-0 left-1/2 -translate-x-1/2 bg-[#6B1D5C] text-white text-[10px] font-semibold px-3 py-0.5 rounded-b-md whitespace-nowrap shadow-xs">
            Best Seller
          </span>
        ) : product.discount >= 50 ? (
          <span className="meesho-blinker absolute top-0 left-1/2 -translate-x-1/2 bg-[#6B1D5C] text-white text-[10px] font-semibold px-3 py-0.5 rounded-b-md whitespace-nowrap shadow-xs">
            Hot Sell
          </span>
        ) : null}
      </Link>

      {/* Product Details */}
      <div className="p-2.5 flex-1 flex flex-col justify-between gap-2">
        <Link href={`/product/${product.id}`} className="block space-y-1.5">
          {/* Truncated Product Name */}
          <h3 className="text-[11px] leading-[13px] text-[#616173] font-medium truncate">
            {product.name}
          </h3>

          {/* Pricing Row */}
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-[15px] font-bold text-[#353543]">
              ₹{product.price}.00
            </span>
            <span className="text-[11px] text-[#8B8BA3] line-through">
              ₹{product.mrp}.00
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

        {/* Magenta Buy Now Button (Screenshot Real App Style) */}
        <button
          type="button"
          onClick={handleBuyNow}
          disabled={!product.inStock || isBuying}
          className="w-full h-9 bg-[#B01C95] hover:bg-[#8E1577] text-white font-bold text-xs rounded-md flex items-center justify-center gap-1.5 transition shadow-xs cursor-pointer disabled:opacity-65"
        >
          <ChevronsRight className="w-4 h-4 stroke-[2.5]" />
          <span>
            {!product.inStock ? "Out of Stock" : isBuying ? "Opening..." : "Buy Now"}
          </span>
        </button>

        {/* Bottom Rating Pill + mTrusted Badge */}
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
          <span className="inline-flex items-center gap-0.5 bg-[#FDF2FA] border border-[#F3CBEB] text-[#60014A] text-[10px] font-bold px-1.5 py-0.5 rounded-full whitespace-nowrap">
            <ShieldCheck className="w-3 h-3 text-[#60014A]" />
            <span>Trusted</span>
          </span>
        </Link>
      </div>
    </div>
  );
}
