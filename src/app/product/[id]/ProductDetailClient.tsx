"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import { useCart } from "@/context/CartContext";
import {
  Star,
  Truck,
  RotateCcw,
  ShieldCheck,
  Check,
  MapPin,
  Heart,
  ChevronRight,
  Share2,
} from "lucide-react";

export default function ProductDetailClient({ id }: { id: string }) {
  const router = useRouter();
  const { products, addToCart, wishlist, toggleWishlist } = useCart();

  const product = products.find((p) => p.id === id) || products[0];
  const [selectedImg, setSelectedImg] = useState<string>(product.images[0]);
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0] || "Free Size");
  const [pincode, setPincode] = useState("");
  const [pincodeStatus, setPincodeStatus] = useState<string | null>(null);
  const [addedAlert, setAddedAlert] = useState(false);

  const isWishlisted = wishlist.includes(product.id);

  const handleAddToCart = () => {
    addToCart(product, selectedSize, 1);
    setAddedAlert(true);
    setTimeout(() => setAddedAlert(false), 2500);
  };

  const handleBuyNow = () => {
    addToCart(product, selectedSize, 1);
    router.push("/checkout");
  };

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (pincode.length === 6) {
      setPincodeStatus(`Available! Expected delivery in ${product.deliveryDays} days with FREE Shipping.`);
    } else {
      setPincodeStatus("Please enter a valid 6-digit Indian PIN code.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white pb-16 md:pb-0">
      <Header />

      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 text-xs text-gray-500 flex items-center gap-1.5 w-full">
        <Link href="/" className="hover:text-[#540945]">Home</Link>
        <ChevronRight className="w-3 h-3" />
        <Link href={`/?category=${encodeURIComponent(product.category)}`} className="hover:text-[#540945]">
          {product.category}
        </Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-gray-900 font-medium truncate max-w-xs">{product.name}</span>
      </div>

      {/* Main Product Layout */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 flex-1 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          {/* Left Column: Image Gallery */}
          <div className="lg:col-span-5 flex flex-col-reverse sm:flex-row gap-3 sm:gap-4 items-start">
            {/* Thumbnails */}
            {product.images.length > 1 && (
              <div className="flex sm:flex-col gap-2 overflow-x-auto sm:overflow-visible">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImg(img)}
                    className={`w-14 h-18 sm:w-16 sm:h-20 rounded-md overflow-hidden border-2 transition flex-shrink-0 cursor-pointer ${
                      selectedImg === img ? "border-[#540945] shadow-xs" : "border-gray-200 opacity-75 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Main Active Image Display */}
            <div className="flex-1 bg-white rounded-xl border border-gray-200 overflow-hidden relative shadow-xs aspect-[4/5] w-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedImg}
                alt={product.name}
                className="w-full h-full object-cover object-center"
              />
              <button
                onClick={() => toggleWishlist(product.id)}
                className="absolute top-3 right-3 p-2 rounded-full bg-white/90 shadow hover:scale-110 transition cursor-pointer"
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? "fill-red-500 text-red-500" : "text-gray-500"}`} />
              </button>
            </div>
          </div>

          {/* Right Column: Product Info & Actions */}
          <div className="lg:col-span-7 space-y-4">
            {/* Box 1: Title, Pricing, Rating */}
            <div className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-xs">
              <div className="flex items-start justify-between gap-3">
                <h1 className="text-base sm:text-lg font-bold text-gray-900 leading-snug">
                  {product.name}
                </h1>
                <button className="text-gray-400 hover:text-gray-600 p-1">
                  <Share2 className="w-4 h-4" />
                </button>
              </div>

              {/* Price Row */}
              <div className="mt-2.5 flex items-baseline gap-2.5">
                <span className="text-2xl sm:text-3xl font-black text-gray-900">
                  ₹{product.price}
                </span>
                <span className="text-xs sm:text-sm text-gray-400 line-through">
                  ₹{product.mrp}
                </span>
                <span className="text-xs sm:text-sm font-bold text-emerald-600">
                  {product.discount}% Off
                </span>
              </div>

              {/* Meesho Green Rating badge */}
              <div className="mt-2.5 flex items-center gap-2.5">
                <div className="inline-flex items-center gap-1 bg-emerald-700 text-white text-[11px] font-bold px-2 py-0.5 rounded">
                  <span>{product.rating}</span>
                  <Star className="w-2.5 h-2.5 fill-current" />
                </div>
                <span className="text-xs text-gray-500">
                  {product.ratingCount.toLocaleString()} Ratings, {product.reviewCount.toLocaleString()} Reviews
                </span>
                <span className="bg-gray-100 text-gray-700 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                  Free Delivery
                </span>
              </div>
            </div>

            {/* Box 2: Size Selection */}
            <div className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-xs">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs sm:text-sm font-bold text-gray-900">Select Size</span>
                <span className="text-xs text-[#540945] font-semibold cursor-pointer hover:underline">
                  Size Guide
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setSelectedSize(sz)}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition cursor-pointer ${
                      selectedSize === sz
                        ? "border-[#540945] bg-amber-50 text-[#540945]"
                        : "border-gray-200 bg-white text-gray-700 hover:border-gray-400"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Box 3: Pincode & Delivery Estimate */}
            <div className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-xs">
              <span className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-1.5 mb-1.5">
                <Truck className="w-4 h-4 text-[#540945]" />
                Delivery Details
              </span>
              <p className="text-[11px] text-gray-500 mb-2.5">
                Check delivery date & cash on delivery for your area.
              </p>
              <form onSubmit={handleCheckPincode} className="flex gap-2 max-w-sm">
                <div className="relative flex-1">
                  <MapPin className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="Enter 6-digit Pincode"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                    className="w-full pl-8 pr-3 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-gray-900 hover:bg-black text-white text-xs font-semibold px-4 py-1.5 rounded-lg transition"
                >
                  Check
                </button>
              </form>
              {pincodeStatus && (
                <p className="text-xs text-emerald-700 font-medium mt-2 flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  {pincodeStatus}
                </p>
              )}
            </div>

            {/* Box 4: Product Specifications */}
            <div className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-xs">
              <h3 className="text-xs sm:text-sm font-bold text-gray-900 mb-2">Product Specifications</h3>
              <p className="text-xs text-gray-600 leading-relaxed mb-3">{product.description}</p>
              <div className="grid grid-cols-2 gap-y-1.5 text-xs border-t border-gray-100 pt-2.5">
                <span className="text-gray-400">Fabric:</span>
                <span className="text-gray-800 font-medium">{product.fabric}</span>
                <span className="text-gray-400">Pattern:</span>
                <span className="text-gray-800 font-medium">{product.pattern}</span>
                <span className="text-gray-400">Color:</span>
                <span className="text-gray-800 font-medium">{product.color}</span>
                <span className="text-gray-400">Dispatch:</span>
                <span className="text-gray-800 font-medium">Within 24 Hours</span>
              </div>
            </div>

            {/* Box 5: Seller Details */}
            <div className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-[10px] text-gray-400 uppercase font-semibold">Sold By</p>
                <p className="text-xs sm:text-sm font-bold text-gray-900">{product.seller.name}</p>
                <div className="flex items-center gap-2 text-[11px] text-gray-500 mt-0.5">
                  <span className="bg-emerald-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                    {product.seller.rating} ★
                  </span>
                  <span>{product.seller.followerCount.toLocaleString()} Followers</span>
                </div>
              </div>
              <button className="border border-[#540945] text-[#540945] hover:bg-amber-50 text-xs font-semibold px-3 py-1.5 rounded-lg transition">
                View Shop
              </button>
            </div>

            {/* CTA Buttons (Desktop & Sticky on Mobile) */}
            <div className="sticky bottom-0 bg-white/95 backdrop-blur-xs p-3 -mx-3 sm:mx-0 rounded-t-xl sm:rounded-xl border sm:border border-gray-200 shadow-lg flex gap-2.5 z-20">
              <button
                onClick={handleAddToCart}
                className="flex-1 border-2 border-[#540945] text-[#540945] hover:bg-amber-50 font-bold py-2.5 rounded-lg text-xs sm:text-sm transition cursor-pointer"
              >
                Add to Cart
              </button>
              <button
                onClick={handleBuyNow}
                className="flex-1 bg-[#540945] hover:bg-[#3D0632] text-white font-bold py-2.5 rounded-lg text-xs sm:text-sm transition shadow-md cursor-pointer"
              >
                Buy Now
              </button>
            </div>

            {/* Added to cart toast notification */}
            {addedAlert && (
              <div className="fixed top-16 right-4 left-4 sm:left-auto bg-gray-900 text-white px-4 py-3 rounded-xl shadow-xl text-xs flex items-center justify-between gap-2 z-50 animate-in fade-in">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Added {product.name.slice(0, 18)}... to cart!</span>
                </div>
                <Link href="/cart" className="underline font-bold text-[#FFA800]">
                  View Cart
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
