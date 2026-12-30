"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import OfferTimer from "@/components/OfferTimer";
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
  ShieldCheck,
} from "lucide-react";

export default function ProductDetailClient({ id }: { id: string }) {
  const router = useRouter();
  const { products, addToCart, wishlist, toggleWishlist, cartCount, storeConfig } = useCart();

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

  const handleShare = async () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({
          title: product.name,
          text: `Check out ${product.name} at ₹${product.price}`,
          url: shareUrl,
        });
        return;
      }
      if (typeof navigator !== "undefined" && navigator.clipboard && shareUrl) {
        await navigator.clipboard.writeText(shareUrl);
        setAddedAlert(true);
        setTimeout(() => setAddedAlert(false), 2000);
      }
    } catch {
      // Share cancelled by user
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F7] pb-20 sm:pb-0">
      {/* Meesho Reference Top Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#EAEAF2] px-3 sm:px-6 py-2.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => router.back()}
              className="p-1.5 -ml-1 text-[#353543] hover:text-[#9F2089] cursor-pointer"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <Link
              href="/"
              aria-label="Home"
              className="font-extrabold text-lg sm:text-xl text-[#570D48] tracking-tight leading-none"
            >
              {storeConfig.storeName || "meesho"}
            </Link>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/"
              className="p-1.5 text-[#353543] hover:text-[#9F2089]"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </Link>

            <button
              onClick={() => toggleWishlist(product.id)}
              className="p-1.5 text-[#353543] hover:text-[#ED3843] cursor-pointer"
              aria-label="Wishlist"
            >
              <Heart
                className={`w-5 h-5 ${
                  isWishlisted ? "fill-[#ED3843] text-[#ED3843]" : ""
                }`}
              />
            </button>

            <Link
              href="/cart"
              className="p-1.5 text-[#353543] hover:text-[#9F2089] relative"
              aria-label="Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 bg-[#9F2089] text-white text-[9px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Desktop-only Breadcrumb */}
      <div className="hidden md:flex max-w-7xl mx-auto px-6 lg:px-8 py-3 text-xs text-[#616173] items-center gap-1.5 w-full">
        <Link href="/" className="hover:text-[#9F2089]">Home</Link>
        <ChevronRight className="w-3 h-3" />
        <Link href={`/?category=${encodeURIComponent(product.category)}`} className="hover:text-[#9F2089]">
          {product.category}
        </Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-[#353543] font-medium truncate max-w-xs">{product.name}</span>
      </div>

      {/* Main Product Layout */}
      <main className="max-w-7xl mx-auto sm:px-6 lg:px-8 sm:py-4 flex-1 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 sm:gap-8">
          {/* Left Column: Image Gallery */}
          <div className="lg:col-span-5 bg-white sm:bg-transparent flex flex-col-reverse sm:flex-row gap-2.5 sm:gap-4 items-start">
            {/* Thumbnails */}
            {product.images.length > 1 && (
              <div className="flex sm:flex-col gap-2 overflow-x-auto sm:overflow-visible px-3 py-2.5 sm:p-0 w-full sm:w-auto no-scrollbar">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImg(img)}
                    className={`w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden border-2 transition flex-shrink-0 cursor-pointer ${
                      selectedImg === img
                        ? "border-[#9F2089] shadow-xs"
                        : "border-[#EAEAF2] opacity-80 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Main Active Image Display */}
            <div className="flex-1 bg-white sm:rounded-xl sm:border border-[#EAEAF2] overflow-hidden relative aspect-square w-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedImg}
                alt={product.name}
                className="w-full h-full object-cover object-center"
              />
              {product.discount >= 50 && (
                <div className="absolute top-3 left-3 bg-[#570B47] text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-xs meesho-blinker">
                  Best Seller
                </div>
              )}
              <button
                onClick={() => toggleWishlist(product.id)}
                className="absolute top-3 right-3 p-2 rounded-full bg-white/95 shadow hover:scale-110 transition cursor-pointer"
                aria-label="Toggle wishlist"
              >
                <Heart
                  className={`w-4 h-4 ${
                    isWishlisted ? "fill-[#ED3843] text-[#ED3843]" : "text-[#616173]"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Right Column: Product Info */}
          <div className="lg:col-span-7 flex flex-col sm:space-y-3">
            {/* Box 1: Title, Pricing, Rating & Trusted Badge */}
            <div className="bg-white px-4 py-3.5 sm:p-5 sm:rounded-xl sm:border border-[#EAEAF2]">
              <div className="flex items-start justify-between gap-3">
                <h1 className="text-[15px] sm:text-lg font-medium sm:font-bold text-[#616173] sm:text-[#353543] leading-snug">
                  {product.name}
                </h1>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    className="sm:hidden text-[#616173] flex flex-col items-center gap-0.5 text-[10px] cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isWishlisted ? "fill-[#ED3843] text-[#ED3843]" : ""
                      }`}
                    />
                    <span>Wishlist</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="text-[#616173] hover:text-[#353543] flex flex-col items-center gap-0.5 text-[10px] cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Share</span>
                  </button>
                </div>
              </div>

              {/* Price Row */}
              <div className="mt-2 flex items-baseline gap-2 flex-wrap">
                <span className="text-2xl sm:text-3xl font-extrabold text-[#353543]">
                  ₹{product.price}
                </span>
                <span className="text-xs sm:text-sm text-[#8B8BA3] line-through">
                  ₹{product.mrp}
                </span>
                <span className="text-xs sm:text-sm font-bold text-[#038D63]">
                  {product.discount}% Off
                </span>
              </div>

              {/* Special Offer Strip & Timer */}
              <div className="mt-2 flex items-center justify-between gap-2 flex-wrap">
                {product.mrp > product.price && (
                  <span className="inline-flex items-center gap-1 bg-[#E8F8F2] text-[#038D63] text-[11px] font-bold px-2.5 py-0.5 rounded-md">
                    Special Offer: Save ₹{product.mrp - product.price}
                  </span>
                )}
                <OfferTimer compact initialSeconds={5420} />
              </div>

              {/* Free Delivery, Meesho Green Rating & mTrusted Badge */}
              <div className="mt-3 flex items-center gap-2.5 flex-wrap">
                <div className="inline-flex items-center gap-1 bg-[#038D63] text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                  <span>{product.rating}</span>
                  <Star className="w-2.5 h-2.5 fill-current" />
                </div>
                <span className="text-xs text-[#616173]">
                  ({product.ratingCount.toLocaleString()} ratings &amp;{" "}
                  {product.reviewCount.toLocaleString()} reviews)
                </span>
                <span className="inline-flex items-center gap-1 bg-[#FFE7FB] text-[#60014A] text-[10px] font-bold px-2 py-0.5 rounded-full">
                  <ShieldCheck className="w-3 h-3 text-[#60014A]" />
                  <span>mTrusted</span>
                </span>
              </div>

              <div className="mt-2.5 flex items-center gap-2">
                <span className="inline-block bg-[#F4F4F8] text-[#353543] text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                  Free Delivery
                </span>
                <span className="text-[11px] text-[#038D63] font-semibold">
                  COD &amp; Instant UPI Available
                </span>
              </div>
            </div>

            <div className="sm:hidden h-2 bg-[#F0F0F5] w-full" />

            {/* Box 2: Size Selection */}
            <div className="bg-white p-4 sm:p-5 sm:rounded-xl sm:border border-[#EAEAF2]">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-sm font-bold text-[#353543]">Select Size</span>
                <span className="text-xs text-[#9F2089] font-semibold">Size Chart</span>
              </div>

              <div className="flex flex-wrap gap-2">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setSelectedSize(sz)}
                    className={`px-4 py-1.5 text-xs font-bold rounded-full border transition cursor-pointer ${
                      selectedSize === sz
                        ? "border-[#9F2089] bg-[#FDF4FA] text-[#9F2089]"
                        : "border-[#D5D5E0] bg-white text-[#353543] hover:border-[#9F2089]/60"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:hidden h-2 bg-[#F0F0F5] w-full" />

            {/* Box 3: Pincode & Delivery Estimate */}
            <div className="bg-white p-4 sm:p-5 sm:rounded-xl sm:border border-[#EAEAF2]">
              <span className="text-sm font-bold text-[#353543] flex items-center gap-1.5 mb-2">
                <Truck className="w-4 h-4 text-[#9F2089]" />
                Check Delivery Date
              </span>
              <form onSubmit={handleCheckPincode} className="flex gap-2 max-w-sm">
                <div className="relative flex-1">
                  <MapPin className="w-3.5 h-3.5 text-[#8B8BA3] absolute left-3 top-2.5" />
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="Enter Delivery Pincode"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                    className="w-full pl-8 pr-3 py-1.5 border border-[#D5D5E0] rounded-lg text-xs text-[#353543] focus:outline-none focus:border-[#9F2089]"
                  />
                </div>
                <button
                  type="submit"
                  className="text-[#9F2089] font-bold text-xs px-3.5 py-1.5 rounded-lg border border-[#9F2089] hover:bg-[#FDF4FA] transition cursor-pointer"
                >
                  CHECK
                </button>
              </form>
              {pincodeStatus && (
                <p className="text-xs text-[#038D63] font-medium mt-2 flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  {pincodeStatus}
                </p>
              )}
            </div>

            <div className="sm:hidden h-2 bg-[#F0F0F5] w-full" />

            {/* Box 4: Product Details */}
            <div className="bg-white p-4 sm:p-5 sm:rounded-xl sm:border border-[#EAEAF2]">
              <h3 className="text-sm font-bold text-[#353543] mb-2">Product Details</h3>
              <p className="text-xs text-[#616173] leading-relaxed mb-3">
                {product.description}
              </p>
              <div className="grid grid-cols-2 gap-y-1.5 text-xs border-t border-[#EAEAF2] pt-2.5">
                <span className="text-[#8B8BA3]">Fabric :</span>
                <span className="text-[#353543] font-medium">{product.fabric}</span>
                <span className="text-[#8B8BA3]">Pattern :</span>
                <span className="text-[#353543] font-medium">{product.pattern}</span>
                <span className="text-[#8B8BA3]">Color :</span>
                <span className="text-[#353543] font-medium">{product.color}</span>
                <span className="text-[#8B8BA3]">Dispatch :</span>
                <span className="text-[#353543] font-medium">Within 24 Hours</span>
              </div>
            </div>

            <div className="sm:hidden h-2 bg-[#F0F0F5] w-full" />

            {/* Box 5: Product Ratings & Reviews */}
            <div className="bg-white p-4 sm:p-5 sm:rounded-xl sm:border border-[#EAEAF2]">
              <h3 className="text-sm font-bold text-[#353543] mb-3">
                Product Ratings &amp; Reviews
              </h3>
              <div className="flex items-center gap-5">
                <div className="text-center min-w-[76px]">
                  <div className="flex items-center justify-center gap-1 text-2xl font-extrabold text-[#038D63]">
                    <span>{product.rating}</span>
                    <Star className="w-5 h-5 fill-current" />
                  </div>
                  <p className="text-[11px] text-[#616173] mt-1">
                    {product.ratingCount.toLocaleString()} Ratings
                  </p>
                  <p className="text-[11px] text-[#8B8BA3]">
                    {product.reviewCount.toLocaleString()} Reviews
                  </p>
                </div>

                <div className="flex-1 space-y-1.5 text-[11px]">
                  {[
                    { label: "Excellent", pct: 64, color: "bg-[#038D63]" },
                    { label: "Very Good", pct: 20, color: "bg-[#22A87C]" },
                    { label: "Good", pct: 9, color: "bg-[#F5A623]" },
                    { label: "Average", pct: 4, color: "bg-[#EC803D]" },
                    { label: "Poor", pct: 3, color: "bg-[#ED3843]" },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center gap-2">
                      <span className="w-16 text-[#616173] truncate">{row.label}</span>
                      <div className="flex-1 h-1.5 bg-[#EAEAF2] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${row.color}`}
                          style={{ width: `${row.pct}%` }}
                        />
                      </div>
                      <span className="w-7 text-right text-[#8B8BA3]">{row.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Desktop CTA Buttons (Inline on Desktop, Fixed on Mobile) */}
            <div className="hidden sm:flex bg-white p-4 rounded-xl border border-[#EAEAF2] gap-3">
              <button
                onClick={handleAddToCart}
                className="flex-1 border border-[#9F2089] text-[#9F2089] hover:bg-[#FDF4FA] font-bold py-3 rounded-lg text-sm transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>
              <button
                onClick={handleBuyNow}
                className="flex-1 bg-[#9F2089] hover:bg-[#570D48] text-white font-bold py-3 rounded-lg text-sm transition shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ChevronsRight className="w-4 h-4" />
                <span>Buy Now</span>
              </button>
            </div>
          </div>
        </div>

        <div className="sm:hidden h-2 bg-[#F0F0F5] w-full mt-2" />

        {/* "Products For You" Section */}
        <section className="sm:mt-8 bg-white sm:bg-transparent p-3 sm:p-0">
          <div className="pb-2.5 mb-2.5 border-b border-[#EAEAF2] flex items-center justify-between">
            <h2 className="text-sm sm:text-base font-bold text-[#353543]">
              Products For You
            </h2>
            <Link href="/" className="text-xs font-bold text-[#9F2089]">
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
          <div className="fixed top-14 right-4 left-4 sm:left-auto bg-[#353543] text-white px-4 py-3 rounded-xl shadow-xl text-xs flex items-center justify-between gap-2 z-50">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#91E5BD]" />
              <span>Added to Cart!</span>
            </div>
            <Link href="/cart" className="underline font-bold text-[#FFC200]">
              View Cart
            </Link>
          </div>
        )}
      </main>

      {/* Mobile Fixed Bottom CTA Bar (Exact Reference Meesho App Style) */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-white px-3 py-2.5 border-t border-[#EAEAF2] shadow-[0_-4px_12px_rgba(0,0,0,0.08)] flex gap-2.5 z-40">
        <button
          onClick={handleAddToCart}
          className="flex-1 border border-[#9F2089] text-[#9F2089] bg-white active:bg-[#FDF4FA] font-bold py-2.5 rounded-lg text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>Add to Cart</span>
        </button>
        <button
          onClick={handleBuyNow}
          className="flex-1 bg-[#9F2089] active:bg-[#570D48] text-white font-bold py-2.5 rounded-lg text-xs transition shadow-sm flex items-center justify-center gap-1 cursor-pointer"
        >
          <ChevronsRight className="w-4 h-4" />
          <span>Buy Now</span>
        </button>
      </div>

      <Footer />
    </div>
  );
}
