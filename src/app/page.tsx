"use client";

import React, { useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import ProductCard from "@/components/ProductCard";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import { useCart } from "@/context/CartContext";
import {
  Snowflake,
  Flame,
  Sparkles,
  ChevronRight,
  TrendingDown,
  Truck,
  ShieldCheck,
  RotateCcw,
  Zap,
} from "lucide-react";

const storyCategories = [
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
    image: "https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=200&auto=format&fit=crop&q=80",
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
    label: "Caps",
    category: "Caps & Gloves",
    image: "https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?w=200&auto=format&fit=crop&q=80",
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
  const [selectedChip, setSelectedChip] = useState<string>("All");
  const [sortBy, setSortBy] = useState<"relevance" | "price-asc" | "price-desc" | "rating">(
    "relevance"
  );

  React.useEffect(() => {
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
  }, [categoryParam]);

  // Top 4 Winter Banners (Real Meesho App style)
  const top4Banners = [
    {
      id: "b1",
      badge: "HOT SALE",
      title: "Winter Puffer Jackets",
      subtitle: "Windproof & Detachable Hood",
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
      subtitle: "Drop-Shoulder Oversized Styles",
      offer: "STARTING ₹399",
      bgGradient: "from-[#1E3A8A] via-[#2563EB] to-[#60A5FA]",
      category: "Hoodies & Sweatshirts",
      tagColor: "bg-blue-200 text-blue-900",
      icon: Flame,
    },
    {
      id: "b3",
      badge: "KASHMIRI",
      title: "Pashmina Shawls & Kurtis",
      subtitle: "Pure Embroidered Woolen Drapes",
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
      subtitle: "Double Bed Cloud Soft Quilts",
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

        if (selectedChip === "Under 350" && p.price > 350) return false;
        if (selectedChip === "Jackets" && p.category !== "Jackets & Coats") return false;
        if (selectedChip === "Hoodies" && p.category !== "Hoodies & Sweatshirts") return false;
        if (selectedChip === "Shawls" && p.category !== "Shawls & Stoles") return false;
        if (selectedChip === "Blankets" && p.category !== "Blankets & Quilts") return false;
        if (selectedChip === "4.0+" && p.rating < 4.0) return false;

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
  }, [products, selectedCategory, selectedChip, searchParam, sortBy]);

  return (
    <div className="min-h-screen flex flex-col bg-white pb-16 md:pb-0 select-none sm:select-auto">
      <Header />

      {/* Meesho App Style Circular Category Stories Row */}
      <div id="categories" className="bg-white border-b border-gray-100 py-2.5 px-3 overflow-x-auto no-scrollbar">
        <div className="flex items-start gap-3.5 max-w-7xl mx-auto">
          {storyCategories.map((item) => {
            const isSelected = selectedCategory === item.category;
            return (
              <button
                key={item.label}
                onClick={() => {
                  setSelectedCategory(item.category);
                  setSelectedChip("All");
                }}
                className="flex flex-col items-center flex-shrink-0 w-14 cursor-pointer group"
              >
                <div
                  className={`w-13 h-13 rounded-full p-0.5 transition ${
                    isSelected
                      ? "bg-gradient-to-tr from-[#540945] to-[#FFA800] ring-2 ring-[#540945]/20"
                      : "bg-gray-200 group-hover:bg-[#540945]/40"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.label}
                    className="w-full h-full rounded-full object-cover border-2 border-white"
                  />
                </div>
                <span
                  className={`text-[10px] mt-1 truncate max-w-full ${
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

      {/* MAIN SCREEN: DIRECT TOP 4 BANNERS */}
      {!searchParam && (
        <section className="px-3 pt-2.5 pb-1 max-w-7xl mx-auto w-full">
          {/* Top 4 Banners Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
            {top4Banners.map((banner) => {
              const Icon = banner.icon;
              return (
                <div
                  key={banner.id}
                  onClick={() => {
                    setSelectedCategory(banner.category);
                    setSelectedChip("All");
                  }}
                  className={`bg-gradient-to-br ${banner.bgGradient} rounded-xl p-3 text-white flex flex-col justify-between shadow-xs active:scale-[0.98] transition-all cursor-pointer relative overflow-hidden aspect-[4/3] sm:aspect-auto sm:min-h-[140px]`}
                >
                  <Icon className="w-18 h-18 text-white/10 absolute -right-2 -bottom-2 pointer-events-none" />

                  <div>
                    <span className={`inline-block ${banner.tagColor} text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider mb-1 shadow-xs`}>
                      {banner.badge}
                    </span>
                    <h3 className="font-extrabold text-xs sm:text-sm leading-tight text-white line-clamp-2">
                      {banner.title}
                    </h3>
                    <p className="text-[10px] text-white/80 line-clamp-1 mt-0.5">
                      {banner.subtitle}
                    </p>
                  </div>

                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-[10px] sm:text-xs font-black tracking-wide bg-white/20 px-1.5 py-0.5 rounded backdrop-blur-xs">
                      {banner.offer}
                    </span>
                    <span className="text-[10px] font-semibold text-white/95 flex items-center gap-0.5">
                      Shop <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Meesho App Deal & Trust Strip */}
          <div className="mt-2.5 bg-gradient-to-r from-[#FDF4FA] via-white to-[#FFF9EC] rounded-lg p-2 grid grid-cols-3 text-center text-[10px] font-semibold text-gray-700 border border-pink-100">
            <div className="flex items-center justify-center gap-1">
              <Truck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Free Delivery</span>
            </div>
            <div className="flex items-center justify-center gap-1 border-x border-pink-100">
              <RotateCcw className="w-3.5 h-3.5 text-blue-600" />
              <span>7-Day Returns</span>
            </div>
            <div className="flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#540945]" />
              <span>COD / Paytm</span>
            </div>
          </div>
        </section>
      )}

      {/* DIRECT BOTTOM ITEMS (Real Meesho App 2-Column Feed) */}
      <main className="px-2.5 sm:px-3 py-2.5 max-w-7xl mx-auto w-full flex-1">
        {/* Feed Header with Flash Tag & Sorting */}
        <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-amber-100 text-[#540945] flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 fill-[#FFA800] text-[#FFA800]" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-gray-900 leading-tight">
                {searchParam
                  ? `Results for "${searchParam}"`
                  : selectedCategory === "All"
                  ? "Products For You"
                  : selectedCategory}
              </h2>
              <p className="text-[10px] text-gray-400">
                {filteredProducts.length} winter items • Lowest Prices
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 text-xs">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort products"
              className="bg-gray-100 border border-gray-200 rounded-lg px-2 py-1 text-[11px] font-semibold text-gray-800 focus:outline-none focus:bg-white focus:border-[#540945]"
            >
              <option value="relevance">Sort: Popular</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        {/* Quick Filter Chips Row */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-2 no-scrollbar text-[11px]">
          {["All", "Under 350", "Jackets", "Hoodies", "Shawls", "Blankets", "4.0+"].map((chip) => (
            <button
              key={chip}
              onClick={() => setSelectedChip(chip)}
              className={`px-2.5 py-1 rounded-full font-medium whitespace-nowrap transition cursor-pointer border ${
                selectedChip === chip
                  ? "bg-[#540945] text-[#FFA800] border-[#540945] font-bold"
                  : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
              }`}
            >
              {chip}
            </button>
          ))}
        </div>

        {/* 2-Column Mobile Feed Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-gray-50 rounded-xl p-8 text-center border border-gray-200 mt-4">
            <p className="text-sm font-bold text-gray-800">No winter products match this filter</p>
            <p className="text-xs text-gray-500 mt-1">
              Try choosing another winter category or clearing your filter.
            </p>
            <button
              onClick={() => {
                setSelectedCategory("All");
                setSelectedChip("All");
              }}
              className="mt-3 bg-[#540945] text-white text-xs font-bold px-4 py-2 rounded-lg"
            >
              Show All Winter Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-3">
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
          Loading Meesho Winter App...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
