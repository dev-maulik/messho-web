"use client";

import React, { useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import ProductCard from "@/components/ProductCard";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import OfferTimer from "@/components/OfferTimer";
import { useCart } from "@/context/CartContext";
import {
  ArrowUpDown,
  ChevronDown,
  SlidersHorizontal,
  ArrowRight,
  X,
  Zap,
  LayoutGrid,
  RotateCcw,
  Banknote,
  BadgePercent,
} from "lucide-react";

const ALL_TILE = {
  label: "All",
  category: "All",
  image: "https://images.unsplash.com/photo-1544923246-77307dd654cb?w=200&auto=format&fit=crop&q=80",
};

function HomeContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");
  const searchParam = searchParams.get("search");

  const { products, storeConfig } = useCart();

  const activeCategories = useMemo(() => {
    return [...storeConfig.categories]
      .filter((c) => c.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [storeConfig.categories]);

  const categoryTiles = useMemo(() => {
    return [
      ALL_TILE,
      ...activeCategories.map((c) => ({
        label: c.label || c.name,
        category: c.name,
        image: c.image,
      })),
    ];
  }, [activeCategories]);
  const [categorySelection, setCategorySelection] = useState<{
    param: string | null;
    value: string;
  } | null>(null);
  const selectedCategory = useMemo(
    () =>
      categorySelection && categorySelection.param === categoryParam
        ? categorySelection.value
        : categoryParam || "All",
    [categorySelection, categoryParam]
  );
  const setSelectedCategory = React.useCallback(
    (value: string) => {
      setCategorySelection({ param: categoryParam, value });
    },
    [categoryParam]
  );
  const [selectedGender, setSelectedGender] = useState<string>("All");
  const [maxPrice, setMaxPrice] = useState<number>(0);
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<"relevance" | "price-asc" | "price-desc" | "rating">(
    "relevance"
  );
  const [activeSheet, setActiveSheet] = useState<"sort" | "category" | "gender" | "filters" | null>(
    null
  );

  // Filtered products list
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        if (selectedCategory !== "All" && p.category !== selectedCategory) {
          return false;
        }
        if (selectedGender !== "All") {
          const n = p.name.toLowerCase();
          if (selectedGender === "Women" && !n.includes("women")) return false;
          if (selectedGender === "Men" && !n.includes("men") && n.includes("women")) return false;
          if (selectedGender === "Kids" && !n.includes("kids")) return false;
        }
        if (maxPrice > 0 && p.price > maxPrice) return false;
        if (minRating > 0 && p.rating < minRating) return false;

        if (searchParam) {
          const q = searchParam.toLowerCase();
          const matchName = p.name.toLowerCase().includes(q);
          const matchCat = p.category.toLowerCase().includes(q);
          const matchSub = p.subcategory.toLowerCase().includes(q);
          if (!matchName && !matchCat && !matchSub) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "price-asc") return a.price - b.price;
        if (sortBy === "price-desc") return b.price - a.price;
        if (sortBy === "rating") return b.rating - a.rating;
        return 0;
      });
  }, [products, selectedCategory, selectedGender, maxPrice, minRating, searchParam, sortBy]);

  return (
    <div className="min-h-screen flex flex-col bg-white pb-16 md:pb-0 select-none sm:select-auto">
      <Header />

      {/* Horizontal Circular Category Strip (Screenshot Exact Design) */}
      <div
        id="categories"
        className="bg-white pt-3 pb-2.5 px-3 overflow-x-auto no-scrollbar border-b border-[#EAEAF2]"
      >
        <div className="flex items-start gap-3.5 max-w-7xl mx-auto">
          {/* Categories Button Tile */}
          <Link
            href="/categories"
            className="flex flex-col items-center w-16 flex-shrink-0 group"
          >
            <div className="w-14 h-14 rounded-full bg-[#FDEAF6] border border-[#F5CBE6] flex items-center justify-center group-hover:scale-105 transition">
              <LayoutGrid className="w-6 h-6 text-[#E4449F]" />
            </div>
            <span className="text-[11px] mt-1 font-medium text-[#353543] truncate max-w-full">
              Categories
            </span>
          </Link>

          {categoryTiles.map((item) => {
            const isSelected = selectedCategory === item.category;
            return (
              <button
                key={item.label}
                onClick={() => setSelectedCategory(item.category)}
                className="flex flex-col items-center w-16 flex-shrink-0 cursor-pointer group"
              >
                <div
                  className={`w-14 h-14 rounded-full p-[2.5px] transition flex items-center justify-center ${
                    isSelected
                      ? "bg-gradient-to-tr from-[#9F2089] via-[#E4449F] to-[#FFC200] ring-2 ring-[#9F2089]/30"
                      : "bg-gradient-to-tr from-[#D99B38] via-[#FFF0B8] to-[#C88424]"
                  }`}
                >
                  <div className="w-full h-full rounded-full bg-white p-[1.5px] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={item.label}
                      className="w-full h-full rounded-full object-cover"
                    />
                  </div>
                </div>
                <span
                  className={`text-[11px] mt-1 truncate max-w-full ${
                    isSelected ? "font-bold text-[#9F2089]" : "font-medium text-[#353543]"
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sale Strip + Hero Banner + Purple Marquee + Value Props + Daily Deals */}
      {!searchParam && (
        <section className="pt-2 pb-1 w-full">
          {storeConfig.saleBanner.enabled && (
            <div className="px-2.5 sm:px-3 max-w-7xl mx-auto space-y-2">
              {/* Thin Top Sale Strip */}
              <div
                onClick={() => setSelectedCategory("All")}
                className="rounded-lg px-3 py-1.5 bg-gradient-to-r from-[#FFC700] via-[#9F2089] to-[#E4449F] text-white flex items-center justify-between gap-2 shadow-2xs cursor-pointer"
              >
                <span className="bg-white text-[#9F2089] text-[9px] font-black px-2 py-0.5 rounded uppercase">
                  MEGA SALE
                </span>
                <span className="text-[11px] sm:text-xs font-extrabold tracking-wide truncate">
                  SALE IS LIVE • UPTO 80% OFF
                </span>
                <span className="bg-[#FFC700] text-[#353543] text-[9px] font-black px-2 py-0.5 rounded-full uppercase">
                  Shop Now
                </span>
              </div>

              {/* Hero Promo Banner */}
              <div
                onClick={() => setSelectedCategory("All")}
                style={{
                  background: `linear-gradient(to right, ${storeConfig.saleBanner.gradientFrom}, ${storeConfig.saleBanner.gradientVia}, ${storeConfig.saleBanner.gradientTo})`,
                }}
                className="rounded-xl px-3 py-3.5 text-white flex items-center justify-between gap-2 shadow-xs cursor-pointer"
              >
                <div className="bg-[#FFC700] text-[#6D071A] text-[9px] font-black px-2 py-1 rounded-md leading-tight text-center uppercase flex-shrink-0">
                  {storeConfig.saleBanner.badgeLine1}
                  <br />
                  {storeConfig.saleBanner.badgeLine2}
                </div>
                <div className="text-center flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-black tracking-wide truncate">
                    {storeConfig.saleBanner.title}
                  </p>
                  <p className="text-[11px] font-extrabold text-[#FFC700]">
                    {storeConfig.saleBanner.subtitle}
                  </p>
                </div>
                <div className="w-7 h-7 rounded-full bg-white text-[#6D071A] flex items-center justify-center flex-shrink-0 shadow-xs">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          )}

          {/* Full-Width Purple Marquee Strip (Screenshot Exact Style) */}
          <div className="mt-2 bg-[#B01C95] py-1.5 overflow-hidden">
            <div className="meesho-marquee-track text-xs font-bold text-white tracking-wide">
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <span key={idx} className="mx-5 whitespace-nowrap">
                  Buy 2 Get 1 Free (Add 3 item to cart) • {storeConfig.saleBanner.title}
                </span>
              ))}
            </div>
          </div>

          {/* 3-Column Trust & Value Props Strip */}
          <div className="bg-[#FDF8FC] border-b border-[#EAEAF2] py-2.5 px-2">
            <div className="max-w-5xl mx-auto grid grid-cols-3 gap-2 text-[10px] sm:text-xs font-semibold text-[#353543]">
              <div className="flex items-center justify-center gap-1.5 text-center">
                <span className="w-6 h-6 rounded-full bg-[#FFE8C8] text-[#9F2089] flex items-center justify-center flex-shrink-0">
                  <RotateCcw className="w-3.5 h-3.5" />
                </span>
                <span className="leading-tight">Easy returns &amp; refunds</span>
              </div>
              <div className="flex items-center justify-center gap-1.5 text-center">
                <span className="w-6 h-6 rounded-full bg-[#FFE8C8] text-[#9F2089] flex items-center justify-center flex-shrink-0">
                  <Banknote className="w-3.5 h-3.5" />
                </span>
                <span className="leading-tight">Cash on delivery</span>
              </div>
              <div className="flex items-center justify-center gap-1.5 text-center">
                <span className="w-6 h-6 rounded-full bg-[#FFE8C8] text-[#9F2089] flex items-center justify-center flex-shrink-0">
                  <BadgePercent className="w-3.5 h-3.5" />
                </span>
                <span className="leading-tight">Lowest price</span>
              </div>
            </div>
          </div>

          {/* Meesho Daily Deals + Live Offer Timer Strip */}
          <div className="bg-[#F6F6F9] py-2.5 px-3 flex items-center justify-center gap-2 border-b border-[#EAEAF2]">
            <span className="text-base sm:text-lg font-extrabold text-[#616173] inline-flex items-center gap-1">
              Meesho Daily Deals
              <Zap className="w-4 h-4 fill-[#E11900] text-[#E11900]" />
            </span>
            <OfferTimer />
          </div>
        </section>
      )}

      {/* Exact Meesho 4-Column Bar: Sort | Category | Gender | Filters */}
      <div className="sticky top-[93px] md:top-[57px] z-30 bg-white border-y border-gray-200 mt-2">
        <div className="max-w-7xl mx-auto grid grid-cols-4 divide-x divide-gray-200 text-xs font-semibold text-gray-800">
          <button
            onClick={() => setActiveSheet(activeSheet === "sort" ? null : "sort")}
            className="py-2.5 px-1 flex items-center justify-center gap-1 hover:bg-gray-50 cursor-pointer"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-gray-600" />
            <span>Sort</span>
          </button>

          <button
            onClick={() => setActiveSheet(activeSheet === "category" ? null : "category")}
            className={`py-2.5 px-1 flex items-center justify-center gap-1 hover:bg-gray-50 cursor-pointer ${
              selectedCategory !== "All" ? "text-[#540945] font-bold" : ""
            }`}
          >
            <span className="truncate">Category</span>
            <ChevronDown className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />
          </button>

          <button
            onClick={() => setActiveSheet(activeSheet === "gender" ? null : "gender")}
            className={`py-2.5 px-1 flex items-center justify-center gap-1 hover:bg-gray-50 cursor-pointer ${
              selectedGender !== "All" ? "text-[#540945] font-bold" : ""
            }`}
          >
            <span>Gender</span>
            <ChevronDown className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />
          </button>

          <button
            onClick={() => setActiveSheet(activeSheet === "filters" ? null : "filters")}
            className={`py-2.5 px-1 flex items-center justify-center gap-1 hover:bg-gray-50 cursor-pointer ${
              maxPrice > 0 || minRating > 0 ? "text-[#540945] font-bold" : ""
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-gray-600" />
            <span>Filters</span>
          </button>
        </div>
      </div>

      {/* Filter / Sort Bottom Sheet */}
      {activeSheet && (
        <div
          className="fixed inset-0 bg-black/40 z-50 flex items-end sm:items-center justify-center"
          onClick={() => setActiveSheet(null)}
        >
          <div
            className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl p-4 space-y-3 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900 uppercase">
                {activeSheet === "sort"
                  ? "Sort By"
                  : activeSheet === "category"
                  ? "Select Category"
                  : activeSheet === "gender"
                  ? "Select Gender"
                  : "Filter Products"}
              </h3>
              <button onClick={() => setActiveSheet(null)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            {activeSheet === "sort" && (
              <div className="space-y-1 text-xs">
                {[
                  { label: "Relevance (Popular)", val: "relevance" },
                  { label: "Price: Low to High", val: "price-asc" },
                  { label: "Price: High to Low", val: "price-desc" },
                  { label: "Ratings (Highest First)", val: "rating" },
                ].map((opt) => (
                  <button
                    key={opt.val}
                    onClick={() => {
                      setSortBy(opt.val as typeof sortBy);
                      setActiveSheet(null);
                    }}
                    className={`w-full text-left py-2.5 px-3 rounded-lg font-medium ${
                      sortBy === opt.val ? "bg-[#FDF4FA] text-[#540945] font-bold" : "text-gray-700"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            {activeSheet === "category" && (
              <div className="space-y-1 text-xs max-h-64 overflow-y-auto">
                <button
                  onClick={() => {
                    setSelectedCategory("All");
                    setActiveSheet(null);
                  }}
                  className={`w-full text-left py-2.5 px-3 rounded-lg font-medium ${
                    selectedCategory === "All" ? "bg-[#FDF4FA] text-[#540945] font-bold" : "text-gray-700"
                  }`}
                >
                  All Categories
                </button>
                {activeCategories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategory(cat.name);
                      setActiveSheet(null);
                    }}
                    className={`w-full text-left py-2.5 px-3 rounded-lg font-medium ${
                      selectedCategory === cat.name ? "bg-[#FDF4FA] text-[#540945] font-bold" : "text-gray-700"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            )}

            {activeSheet === "gender" && (
              <div className="space-y-1 text-xs">
                {["All", "Women", "Men", "Kids"].map((g) => (
                  <button
                    key={g}
                    onClick={() => {
                      setSelectedGender(g);
                      setActiveSheet(null);
                    }}
                    className={`w-full text-left py-2.5 px-3 rounded-lg font-medium ${
                      selectedGender === g ? "bg-[#FDF4FA] text-[#540945] font-bold" : "text-gray-700"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            )}

            {activeSheet === "filters" && (
              <div className="space-y-3 text-xs">
                <div>
                  <p className="font-bold text-gray-700 mb-1.5">Price</p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { label: "All", val: 0 },
                      { label: "Under ₹300", val: 300 },
                      { label: "Under ₹400", val: 400 },
                      { label: "Under ₹500", val: 500 },
                    ].map((p) => (
                      <button
                        key={p.val}
                        onClick={() => setMaxPrice(p.val)}
                        className={`px-3 py-1.5 rounded-full border ${
                          maxPrice === p.val
                            ? "border-[#540945] bg-[#FDF4FA] text-[#540945] font-bold"
                            : "border-gray-200 text-gray-700"
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="font-bold text-gray-700 mb-1.5">Rating</p>
                  <div className="flex gap-2">
                    {[
                      { label: "All", val: 0 },
                      { label: "4.0★ & above", val: 4.0 },
                      { label: "4.4★ & above", val: 4.4 },
                    ].map((r) => (
                      <button
                        key={r.val}
                        onClick={() => setMinRating(r.val)}
                        className={`px-3 py-1.5 rounded-full border ${
                          minRating === r.val
                            ? "border-[#540945] bg-[#FDF4FA] text-[#540945] font-bold"
                            : "border-gray-200 text-gray-700"
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => {
                      setSelectedCategory("All");
                      setSelectedGender("All");
                      setMaxPrice(0);
                      setMinRating(0);
                      setSortBy("relevance");
                      setActiveSheet(null);
                    }}
                    className="flex-1 py-2.5 border border-gray-300 rounded-lg font-bold text-gray-700"
                  >
                    Clear All
                  </button>
                  <button
                    onClick={() => setActiveSheet(null)}
                    className="flex-1 py-2.5 bg-[#540945] text-white rounded-lg font-bold"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Direct Edge-to-Edge 2-Column Product Feed */}
      <main className="max-w-7xl mx-auto w-full flex-1 bg-white">
        <div className="px-4 pt-3.5 pb-2.5 flex items-center justify-between">
          <h2 className="text-[19px] sm:text-[22px] font-normal text-[#353543]">
            Products For You
          </h2>
          <span className="text-[11px] text-[#8B8BA3] font-semibold">
            {filteredProducts.length} items
          </span>
        </div>
        {filteredProducts.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-bold text-[#353543]">No products match this filter</p>
            <button
              onClick={() => {
                setSelectedCategory("All");
                setSelectedGender("All");
                setMaxPrice(0);
                setMinRating(0);
              }}
              className="mt-3 bg-[#540945] text-white text-xs font-bold px-4 py-2 rounded-lg"
            >
              Show All Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white text-gray-500 text-xs">
          Loading Meesho...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
