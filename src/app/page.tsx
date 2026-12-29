"use client";

import React, { useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import ProductCard from "@/components/ProductCard";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import { useCart } from "@/context/CartContext";
import {
  ArrowUpDown,
  ChevronDown,
  SlidersHorizontal,
  ArrowRight,
  Snowflake,
  Flame,
  Sparkles,
  TrendingDown,
  X,
} from "lucide-react";
import { categoriesList } from "@/data/mockProducts";

const categoryTiles = [
  {
    label: "All Winter",
    category: "All",
    image: "https://images.unsplash.com/photo-1544923246-77307dd654cb?w=200&auto=format&fit=crop&q=80",
  },
  {
    label: "Jackets",
    category: "Jackets & Coats",
    image: "https://images.unsplash.com/photo-1548883354-7622d03aca27?w=200&auto=format&fit=crop&q=80",
  },
  {
    label: "Hoodies",
    category: "Hoodies & Sweatshirts",
    image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=200&auto=format&fit=crop&q=80",
  },
  {
    label: "Shawls",
    category: "Shawls & Stoles",
    image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=200&auto=format&fit=crop&q=80",
  },
  {
    label: "Sweaters",
    category: "Sweaters & Cardigans",
    image: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=200&auto=format&fit=crop&q=80",
  },
  {
    label: "Blankets",
    category: "Blankets & Quilts",
    image: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=200&auto=format&fit=crop&q=80",
  },
  {
    label: "Thermals",
    category: "Thermal Wear",
    image: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=200&auto=format&fit=crop&q=80",
  },
  {
    label: "Boots",
    category: "Winter Footwear",
    image: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=200&auto=format&fit=crop&q=80",
  },
  {
    label: "Caps & Gloves",
    category: "Caps & Gloves",
    image: "https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?w=200&auto=format&fit=crop&q=80",
  },
  {
    label: "Kids Winter",
    category: "Jackets & Coats",
    image: "https://images.unsplash.com/photo-1519457431-44ccd64a579b?w=200&auto=format&fit=crop&q=80",
  },
];

function HomeContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");
  const searchParam = searchParams.get("search");

  const { products } = useCart();
  const [selectedCategory, setSelectedCategory] = useState<string>(
    categoryParam || "All"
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

  React.useEffect(() => {
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
  }, [categoryParam]);

  // Top 4 Winter Banners
  const top4Banners = [
    {
      id: "b1",
      badge: "HOT SALE",
      title: "Winter Puffer Jackets",
      offer: "UP TO 72% OFF",
      bgGradient: "from-[#540945] via-[#7B1164] to-[#FFA800]",
      category: "Jackets & Coats",
      tagColor: "bg-[#FFA800] text-black",
      icon: Snowflake,
    },
    {
      id: "b2",
      badge: "COZY WEAR",
      title: "Heavy Fleece Hoodies",
      offer: "STARTING ₹399",
      bgGradient: "from-[#1E3A8A] via-[#2563EB] to-[#60A5FA]",
      category: "Hoodies & Sweatshirts",
      tagColor: "bg-blue-200 text-blue-900",
      icon: Flame,
    },
    {
      id: "b3",
      badge: "KASHMIRI",
      title: "Pashmina Shawls",
      offer: "STARTING ₹319",
      bgGradient: "from-[#831843] via-[#BE185D] to-[#F472B6]",
      category: "Shawls & Stoles",
      tagColor: "bg-pink-200 text-pink-900",
      icon: Sparkles,
    },
    {
      id: "b4",
      badge: "COMFORT",
      title: "Mink Blankets & Quilts",
      offer: "STARTING ₹449",
      bgGradient: "from-[#064E3B] via-[#059669] to-[#34D399]",
      category: "Blankets & Quilts",
      tagColor: "bg-emerald-200 text-emerald-900",
      icon: TrendingDown,
    },
  ];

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

      {/* 2-Row Circular Category Grid (Exact Meesho App Style) */}
      <div
        id="categories"
        className="bg-white pt-3 pb-2.5 px-3 overflow-x-auto no-scrollbar border-b border-gray-100"
      >
        <div className="grid grid-rows-2 grid-flow-col gap-x-4 gap-y-3 max-w-7xl mx-auto">
          {categoryTiles.map((item) => {
            const isSelected = selectedCategory === item.category && item.label !== "Kids Winter";
            return (
              <button
                key={item.label}
                onClick={() => setSelectedCategory(item.category)}
                className="flex flex-col items-center w-16 cursor-pointer group"
              >
                <div
                  className={`w-14 h-14 rounded-full p-1 transition flex items-center justify-center ${
                    isSelected
                      ? "bg-[#FDF4FA] ring-2 ring-[#540945]"
                      : "bg-[#EEF2FB] group-hover:bg-pink-50"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.label}
                    className="w-full h-full rounded-full object-cover"
                  />
                </div>
                <span
                  className={`text-[11px] mt-1 truncate max-w-full ${
                    isSelected ? "font-bold text-[#540945]" : "font-medium text-gray-700"
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sale Coming Soon / Winter Maha Sale Banner + Top 4 Banners */}
      {!searchParam && (
        <section className="px-2.5 sm:px-3 pt-2 pb-1 max-w-7xl mx-auto w-full space-y-2">
          {/* Sleek Meesho Maha Sale Strip */}
          <div
            onClick={() => setSelectedCategory("All")}
            className="bg-gradient-to-r from-[#6D071A] via-[#9E0B22] to-[#540945] rounded-xl px-3 py-2.5 text-white flex items-center justify-between gap-2 shadow-xs cursor-pointer"
          >
            <div className="bg-[#FFC700] text-[#6D071A] text-[9px] font-black px-2 py-1 rounded-md leading-tight text-center uppercase flex-shrink-0">
              Winter
              <br />
              Maha Sale
            </div>
            <div className="text-center flex-1 min-w-0">
              <p className="text-xs sm:text-sm font-black tracking-wide truncate">
                WINTER SALE LIVE NOW
              </p>
              <p className="text-[11px] font-extrabold text-[#FFC700]">
                UPTO 75% OFF
              </p>
            </div>
            <div className="w-7 h-7 rounded-full bg-white text-[#6D071A] flex items-center justify-center flex-shrink-0 shadow-xs">
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>

          {/* Top 4 Winter Banners */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {top4Banners.map((banner) => {
              const Icon = banner.icon;
              return (
                <div
                  key={banner.id}
                  onClick={() => setSelectedCategory(banner.category)}
                  className={`bg-gradient-to-br ${banner.bgGradient} rounded-xl p-2.5 sm:p-3 text-white flex flex-col justify-between shadow-2xs active:scale-[0.98] transition-all cursor-pointer relative overflow-hidden min-h-[92px] sm:min-h-[120px]`}
                >
                  <Icon className="w-14 h-14 text-white/10 absolute -right-2 -bottom-2 pointer-events-none" />
                  <div>
                    <span
                      className={`inline-block ${banner.tagColor} text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider mb-1`}
                    >
                      {banner.badge}
                    </span>
                    <h3 className="font-extrabold text-xs sm:text-sm leading-tight text-white line-clamp-1">
                      {banner.title}
                    </h3>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between">
                    <span className="text-[10px] font-black bg-white/20 px-1.5 py-0.5 rounded">
                      {banner.offer}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Exact Meesho 4-Column Bar: Sort | Category | Gender | Filters */}
      <div className="sticky top-[102px] md:top-[58px] z-30 bg-white border-y border-gray-200 mt-2">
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
                  All Winter Categories
                </button>
                {categoriesList.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setActiveSheet(null);
                    }}
                    className={`w-full text-left py-2.5 px-3 rounded-lg font-medium ${
                      selectedCategory === cat ? "bg-[#FDF4FA] text-[#540945] font-bold" : "text-gray-700"
                    }`}
                  >
                    {cat}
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
        {filteredProducts.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-bold text-gray-800">No winter products match this filter</p>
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
