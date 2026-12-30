"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";

export default function Navbar({
  selectedCategory,
  onSelectCategory,
}: {
  selectedCategory?: string;
  onSelectCategory?: (category: string) => void;
}) {
  const { storeConfig } = useCart();
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  const activeCategories = [...storeConfig.categories]
    .filter((c) => c.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="relative bg-white border-b border-gray-100 z-30 hidden md:block">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center justify-between text-xs font-semibold text-gray-700 gap-4 overflow-x-auto no-scrollbar">
          {activeCategories.map((cat) => {
            const isSelected = selectedCategory === cat.name;
            return (
              <div
                key={cat.id}
                className="relative py-3 group cursor-pointer"
                onMouseEnter={() => setHoveredCategory(cat.name)}
                onMouseLeave={() => setHoveredCategory(null)}
                onClick={() => onSelectCategory && onSelectCategory(cat.name)}
              >
                <span
                  className={`hover:text-[#540945] transition whitespace-nowrap pb-3 border-b-2 ${
                    isSelected
                      ? "text-[#540945] border-[#540945] font-bold"
                      : "border-transparent group-hover:border-[#540945]"
                  }`}
                >
                  {cat.name}
                </span>

                {hoveredCategory === cat.name && cat.subcategories.length > 0 && (
                  <div className="absolute top-full left-0 bg-white shadow-lg border border-gray-100 rounded-b-lg p-3 w-56 z-50">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                      Popular in {cat.name}
                    </p>
                    <div className="flex flex-col gap-1">
                      {cat.subcategories.map((sub) => (
                        <Link
                          key={sub}
                          href={`/?category=${encodeURIComponent(cat.name)}`}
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
