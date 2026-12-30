"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { useCart } from "@/context/CartContext";
import {
  Star,
  Truck,
  Check,
  MapPin,
  Heart,
  ChevronRight,
  Share2,
  ArrowLeft,
  Search,
  ShoppingCart,
  ChevronsRight,
} from "lucide-react";

export default function ProductDetailClient({ id }: { id: string }) {
  const router = useRouter();
  const { products, addToCart, wishlist, toggleWishlist, cartCount } = useCart();

  const product = products.find((p) => p.id === id) || products[0];
  const [selectedImgState, setSelectedImg] = useState<string | null>(null);
  const [selectedSizeState, setSelectedSize] = useState<string | null>(null);
  const selectedImg =
    selectedImgState && product.images.includes(selectedImgState)
      ? selectedImgState
      : product.images[0];
  const selectedSize =
    selectedSizeState && product.sizes.includes(selectedSizeState)
      ? selectedSizeState
      : product.sizes[0] || "Free Size";
  const [pincode, setPincode] = useState("");
  const [pincodeStatus, setPincodeStatus] = useState<string | null>(null);
  const [addedAlert, setAddedAlert] = useState(false);

  const isWishlisted = wishlist.includes(product.id);

  // Other products for "Products For You" section
  const otherProducts = useMemo(() => {
    return products.filter((p) => p.id !== product.id);
  }, [products, product.id]);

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
      setPincodeStatus(
        `Available! Expected delivery in ${product.deliveryDays} days with FREE Shipping.`
      );
    } else {
      setPincodeStatus("Please enter a valid 6-digit Indian PIN code.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F7] pb-20 sm:pb-0">
      {/* Real Meesho App Top Bar (No Search Input Box) */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100 px-3 sm:px-6 py-2.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="p-1.5 -ml-1 text-gray-800 hover:text-[#540945] cursor-pointer"
            aria-label="Go back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/"
              className="p-1.5 text-gray-700 hover:text-[#540945]"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </Link>

            <button
              onClick={() => toggleWishlist(product.id)}
              className="p-1.5 text-gray-700 hover:text-red-500 cursor-pointer"
              aria-label="Wishlist"
            >
              <Heart
                className={`w-5 h-5 ${
                  isWishlisted ? "fill-red-500 text-red-500" : ""
                }`}
              />
            </button>

            <Link
              href="/cart"
              className="p-1.5 text-gray-700 hover:text-[#540945] relative"
              aria-label="Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 bg-[#540945] text-white text-[9px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Desktop-only Breadcrumb */}
      <div className="hidden md:flex max-w-7xl mx-auto px-6 lg:px-8 py-3 text-xs text-gray-500 items-center gap-1.5 w-full">
        <Link href="/" className="hover:text-[#540945]">Home</Link>
        <ChevronRight className="w-3 h-3" />
        <Link href={`/?category=${encodeURIComponent(product.category)}`} className="hover:text-[#540945]">
          {product.category}
        </Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-gray-900 font-medium truncate max-w-xs">{product.name}</span>
      </div>

      {/* Main Product Layout */}
      <main className="max-w-7xl mx-auto sm:px-6 lg:px-8 sm:py-4 flex-1 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-8">
          {/* Left Column: Image Gallery */}
          <div className="lg:col-span-5 bg-white sm:bg-transparent flex flex-col-reverse sm:flex-row gap-3 sm:gap-4 items-start">
            {/* Thumbnails */}
            {product.images.length > 1 && (
              <div className="flex sm:flex-col gap-2 overflow-x-auto sm:overflow-visible px-3 pb-3 sm:p-0">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImg(img)}
                    className={`w-14 h-16 sm:w-16 sm:h-20 rounded-md overflow-hidden border-2 transition flex-shrink-0 cursor-pointer ${
                      selectedImg === img
                        ? "border-[#540945] shadow-xs"
                        : "border-gray-200 opacity-75 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Main Active Image Display */}
            <div className="flex-1 bg-white sm:rounded-xl sm:border border-gray-200 overflow-hidden relative aspect-[4/5] w-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedImg}
                alt={product.name}
                className="w-full h-full object-cover object-center"
              />
              <button
                onClick={() => toggleWishlist(product.id)}
                className="absolute top-3 right-3 p-2 rounded-full bg-white/90 shadow hover:scale-110 transition cursor-pointer"
                aria-label="Toggle wishlist"
              >
                <Heart
                  className={`w-5 h-5 ${
                    isWishlisted ? "fill-red-500 text-red-500" : "text-gray-500"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Right Column: Product Info */}
          <div className="lg:col-span-7 space-y-2.5 sm:space-y-4">
            {/* Box 1: Title, Pricing, Rating */}
            <div className="bg-white p-4 sm:p-5 sm:rounded-xl sm:border border-gray-200">
              <div className="flex items-start justify-between gap-3">
                <h1 className="text-sm sm:text-lg font-medium sm:font-bold text-gray-800 sm:text-gray-900 leading-snug">
                  {product.name}
                </h1>
                <button className="text-gray-500 hover:text-gray-800 p-1 flex flex-col items-center gap-0.5 text-[10px]">
                  <Share2 className="w-4 h-4" />
                  <span className="sm:hidden">Share</span>
                </button>
              </div>

              {/* Price Row */}
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                  ₹{product.price}
                </span>
                <span className="text-xs sm:text-sm text-gray-400 line-through">
                  ₹{product.mrp}
                </span>
                <span className="text-xs sm:text-sm font-bold text-emerald-600">
                  {product.discount}% off
                </span>
              </div>

              {/* Free Delivery & Meesho Green Rating badge */}
              <div className="mt-2.5 flex items-center gap-2.5 flex-wrap">
                <div className="inline-flex items-center gap-1 bg-emerald-700 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                  <span>{product.rating}</span>
                  <Star className="w-2.5 h-2.5 fill-current" />
                </div>
                <span className="text-xs text-gray-500">
                  {product.ratingCount.toLocaleString()} Ratings,{" "}
                  {product.reviewCount.toLocaleString()} Reviews
                </span>
              </div>

              <div className="mt-2.5">
                <span className="inline-block bg-gray-100 text-gray-700 text-[11px] font-medium px-2.5 py-0.5 rounded-full">
                  Free Delivery
                </span>
              </div>
            </div>

            {/* Box 2: Size Selection */}
            <div className="bg-white p-4 sm:p-5 sm:rounded-xl sm:border border-gray-200">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-sm font-bold text-gray-900">Select Size</span>
                <span className="text-xs text-[#540945] font-semibold">Size Chart</span>
              </div>

              <div className="flex flex-wrap gap-2">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setSelectedSize(sz)}
                    className={`px-4 py-1.5 text-xs font-bold rounded-full border transition cursor-pointer ${
                      selectedSize === sz
                        ? "border-[#540945] bg-[#FDF4FA] text-[#540945]"
                        : "border-gray-300 bg-white text-gray-700 hover:border-gray-400"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Box 3: Pincode & Delivery Estimate */}
            <div className="bg-white p-4 sm:p-5 sm:rounded-xl sm:border border-gray-200">
              <span className="text-sm font-bold text-gray-900 flex items-center gap-1.5 mb-2">
                <Truck className="w-4 h-4 text-[#540945]" />
                Check Delivery Date
              </span>
              <form onSubmit={handleCheckPincode} className="flex gap-2 max-w-sm">
                <div className="relative flex-1">
                  <MapPin className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="Enter Delivery Pincode"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                    className="w-full pl-8 pr-3 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
                  />
                </div>
                <button
                  type="submit"
                  className="text-[#540945] font-bold text-xs px-3 py-1.5 rounded-lg border border-[#540945] hover:bg-pink-50 transition cursor-pointer"
                >
                  CHECK
                </button>
              </form>
              {pincodeStatus && (
                <p className="text-xs text-emerald-700 font-medium mt-2 flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  {pincodeStatus}
                </p>
              )}
            </div>

            {/* Box 4: Product Details */}
            <div className="bg-white p-4 sm:p-5 sm:rounded-xl sm:border border-gray-200">
              <h3 className="text-sm font-bold text-gray-900 mb-2">Product Details</h3>
              <p className="text-xs text-gray-600 leading-relaxed mb-3">
                {product.description}
              </p>
              <div className="grid grid-cols-2 gap-y-1.5 text-xs border-t border-gray-100 pt-2.5">
                <span className="text-gray-400">Fabric :</span>
                <span className="text-gray-800 font-medium">{product.fabric}</span>
                <span className="text-gray-400">Pattern :</span>
                <span className="text-gray-800 font-medium">{product.pattern}</span>
                <span className="text-gray-400">Color :</span>
                <span className="text-gray-800 font-medium">{product.color}</span>
                <span className="text-gray-400">Dispatch :</span>
                <span className="text-gray-800 font-medium">Within 24 Hours</span>
              </div>
            </div>

            {/* Desktop CTA Buttons (Inline on Desktop, Fixed on Mobile) */}
            <div className="hidden sm:flex bg-white p-4 rounded-xl border border-gray-200 gap-3">
              <button
                onClick={handleAddToCart}
                className="flex-1 border-2 border-[#540945] text-[#540945] hover:bg-[#FDF4FA] font-bold py-3 rounded-lg text-sm transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>
              <button
                onClick={handleBuyNow}
                className="flex-1 bg-[#540945] hover:bg-[#3D0632] text-white font-bold py-3 rounded-lg text-sm transition shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ChevronsRight className="w-4 h-4" />
                <span>Buy Now</span>
              </button>
            </div>
          </div>
        </div>

        {/* "Products For You" Section (Other Winter Products) */}
        <section className="mt-3 sm:mt-8 bg-white sm:bg-transparent p-3 sm:p-0">
          <div className="pb-2.5 mb-2.5 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-sm sm:text-base font-bold text-gray-900">
              Products For You
            </h2>
            <Link href="/" className="text-xs font-bold text-[#540945]">
              View All
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-3">
            {otherProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>

        {/* Added to cart toast notification */}
        {addedAlert && (
          <div className="fixed top-14 right-4 left-4 sm:left-auto bg-gray-900 text-white px-4 py-3 rounded-xl shadow-xl text-xs flex items-center justify-between gap-2 z-50 animate-in fade-in">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400" />
              <span>Added to Cart!</span>
            </div>
            <Link href="/cart" className="underline font-bold text-[#FFA800]">
              View Cart
            </Link>
          </div>
        )}
      </main>

      {/* Mobile Fixed Bottom CTA Bar (Exact Meesho App Style) */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-white px-3 py-2.5 border-t border-gray-200 shadow-[0_-4px_12px_rgba(0,0,0,0.08)] flex gap-2.5 z-40">
        <button
          onClick={handleAddToCart}
          className="flex-1 border border-[#540945] text-[#540945] bg-white active:bg-pink-50 font-bold py-2.5 rounded-lg text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>Add to Cart</span>
        </button>
        <button
          onClick={handleBuyNow}
          className="flex-1 bg-[#540945] active:bg-[#3D0632] text-white font-bold py-2.5 rounded-lg text-xs transition shadow-sm flex items-center justify-center gap-1 cursor-pointer"
        >
          <ChevronsRight className="w-4 h-4" />
          <span>Buy Now</span>
        </button>
      </div>

      <Footer />
    </div>
  );
}
