"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import { useCart } from "@/context/CartContext";
import { ArrowLeft, Package, ChevronRight } from "lucide-react";

export default function OrdersPage() {
  const router = useRouter();
  const { orders } = useCart();

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F7] pb-20 md:pb-0">
      {/* App-style Top Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 px-3 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="p-1 text-gray-700 hover:text-[#540945] cursor-pointer"
            aria-label="Go back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-sm sm:text-base font-bold text-gray-900 uppercase">
            MY ORDERS
          </h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-3 sm:px-6 py-4 flex-1 w-full">
        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center mt-6 shadow-2xs">
            <div className="w-16 h-16 bg-amber-50 text-[#540945] rounded-full flex items-center justify-center mx-auto mb-3">
              <Package className="w-8 h-8" />
            </div>
            <h2 className="text-base font-bold text-gray-900">No Orders Yet</h2>
            <p className="text-xs text-gray-500 mt-1">
              You haven&apos;t placed any orders yet. Explore our Winter Collection!
            </p>
            <Link
              href="/"
              className="mt-5 inline-block bg-[#540945] hover:bg-[#3D0632] text-white font-bold px-6 py-2.5 rounded-lg text-xs transition"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <Link
                key={order.id}
                href={`/order-success?id=${encodeURIComponent(order.id)}`}
                className="block bg-white rounded-xl border border-gray-200 p-3.5 sm:p-4 shadow-2xs hover:border-[#540945]/40 transition"
              >
                <div className="flex items-center justify-between pb-2.5 border-b border-gray-100 text-xs">
                  <div>
                    <span className="font-mono font-bold text-gray-900">{order.id}</span>
                    <span className="text-gray-400 ml-2 text-[11px]">{order.orderDate}</span>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      order.status === "Delivered"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-[#FDF4FA] text-[#540945]"
                    }`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="py-2.5 space-y-2">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3 text-xs">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.product.images[0]}
                        alt=""
                        className="w-12 h-14 rounded-lg object-cover border border-gray-200 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 truncate">
                          {item.product.name}
                        </p>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          Size: {item.selectedSize} • Qty: {item.quantity}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-gray-500">
                    Expected by <strong className="text-gray-800">{order.estimatedDeliveryDate}</strong>
                  </span>
                  <span className="font-extrabold text-gray-900">
                    ₹{order.totalAmount}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
