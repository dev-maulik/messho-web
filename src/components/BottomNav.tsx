"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Grid, Snowflake, Package, ShoppingCart } from "lucide-react";
import { useCart } from "@/context/CartContext";

export default function BottomNav() {
  const pathname = usePathname();
  const { cartCount, orders } = useCart();

  const navItems = [
    { label: "Home", href: "/", icon: Home },
    { label: "Winter", href: "/?category=Jackets+%26+Coats", icon: Snowflake, highlight: true },
    { label: "Categories", href: "/#categories", icon: Grid },
    { label: "Orders", href: "/order-success", icon: Package, badge: orders.length > 0 ? orders.length : undefined },
    { label: "Cart", href: "/cart", icon: ShoppingCart, badge: cartCount > 0 ? cartCount : undefined },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 px-2 py-1.5 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1 px-2 relative transition cursor-pointer ${
                isActive ? "text-[#540945]" : item.highlight ? "text-[#FFA800] font-bold" : "text-gray-500 hover:text-gray-900"
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? "stroke-[2.5]" : "stroke-[1.8]"}`} />
                {item.badge !== undefined && (
                  <span className="absolute -top-1 -right-2 bg-[#540945] text-white text-[9px] font-bold rounded-full h-3.5 w-3.5 flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className={`text-[10px] mt-0.5 ${isActive ? "font-bold text-[#540945]" : "font-medium"}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
