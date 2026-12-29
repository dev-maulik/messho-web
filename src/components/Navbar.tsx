"use client";

import React, { useState } from "react";
import Link from "next/link";
import { categoriesList } from "@/data/mockProducts";

const categorySubmenus: Record<string, string[]> = {
  "Jackets & Coats": ["Puffer Jackets", "Trekking Jackets", "Bomber Jackets", "Windproof Coats"],
  "Hoodies & Sweatshirts": ["Oversized Hoodies", "Fleece Sweatshirts", "Graphic Hoodies", "Zipper Hoodies"],
  "Shawls & Stoles": ["Pashmina Shawls", "Kashmiri Embroidered", "Woolen Kurtis", "Silk Wool Drapes"],
  "Sweaters & Cardigans": ["Buttoned Cardigans", "Turtle Neck Sweaters", "Cable Knit Sweaters", "V-Neck Pullovers"],
  "Blankets & Quilts": ["Korean Mink Blankets", "Reversible Comforters", "Heavy Winter Quilts", "Fleece Throws"],
  "Thermal Wear": ["Body Warmers", "Thermal Tops", "Thermal Bottoms", "Ultra-Warm Sets"],
  "Winter Footwear": ["Ankle Fur Boots", "Snow Boots", "Warm Woolen Slippers", "Winter Sneakers"],
  "Caps & Gloves": ["Beanie Caps", "Fleece Neck Warmers", "Touchscreen Gloves", "Mufflers"],
};

export default function Navbar({
  selectedCategory,
  onSelectCategory,
}: {
  selectedCategory?: string;
  onSelectCategory?: (category: string) => void;
}) {
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  return (
    <div className="relative bg-white border-b border-gray-100 z-30 hidden md:block">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center justify-between text-xs font-semibold text-gray-700">
          {categoriesList.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <div
                key={cat}
                className="relative py-3 group cursor-pointer"
                onMouseEnter={() => setHoveredCategory(cat)}
                onMouseLeave={() => setHoveredCategory(null)}
                onClick={() => onSelectCategory && onSelectCategory(cat)}
              >
                <span
                  className={`hover:text-[#540945] transition whitespace-nowrap pb-3 border-b-2 ${
                    isSelected
                      ? "text-[#540945] border-[#540945] font-bold"
                      : "border-transparent group-hover:border-[#540945]"
                  }`}
                >
                  {cat}
                </span>

                {hoveredCategory === cat && categorySubmenus[cat] && (
                  <div className="absolute top-full left-0 bg-white shadow-lg border border-gray-100 rounded-b-lg p-3 w-56 z-50">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                      Popular in {cat}
                    </p>
                    <div className="flex flex-col gap-1">
                      {categorySubmenus[cat].map((sub) => (
                        <Link
                          key={sub}
                          href={`/?category=${encodeURIComponent(cat)}`}
                          className="text-xs text-gray-700 hover:text-[#540945] transition py-0.5"
                        >
                          {sub}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
