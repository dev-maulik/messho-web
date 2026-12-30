"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import { useCart } from "@/context/CartContext";
import { Order } from "@/types";
import { ArrowLeft, Package, ChevronRight, Search, CheckCircle2 } from "lucide-react";

export default function OrdersPage() {
  const router = useRouter();
  const { orders: contextOrders } = useCart();
  const [liveOrders, setLiveOrders] = useState<Order[] | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadOrders = async () => {
      await Promise.resolve();
      let myIds: string[] = [];
      try {
        const raw = localStorage.getItem("meesho_my_order_ids");
        myIds = raw ? JSON.parse(raw) : [];
      } catch {}

      if (myIds.length === 0) {
        if (!cancelled) {
          setLiveOrders([]);
          setLoading(false);
        }
        return;
      }

      try {
        const res = await fetch(`/api/orders?ids=${encodeURIComponent(myIds.join(","))}`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (!cancelled && data?.success && Array.isArray(data.orders)) {
          setLiveOrders(data.orders);
        }
      } catch {
        // Ignore network errors and keep local context fallback
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadOrders();
    return () => {
      cancelled = true;
    };
  }, []);

  // Only show confirmed orders (PAID or COD), excluding abandoned PENDING attempts
  const confirmedOrders = useMemo(() => {
    const source = liveOrders ?? contextOrders;
    return source
      .filter((o) => o.paymentStatus === "PAID" || o.paymentStatus === "COD")
      .filter((o) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        const matchId = o.id.toLowerCase().includes(q);
        const matchItem = o.items.some((i) =>
          i.product.name.toLowerCase().includes(q)
        );
        return matchId || matchItem;
      });
  }, [liveOrders, contextOrders, searchQuery]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F7] pb-20 md:pb-0">
      {/* App-style Top Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#EAEAF2] px-3 sm:px-6 py-3">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="p-1 text-[#353543] hover:text-[#9F2089] cursor-pointer"
            aria-label="Go back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-sm sm:text-base font-bold text-[#353543] uppercase">
            MY ORDERS
          </h1>
        </div>

        {/* Search Orders Bar (Meesho App Style) */}
        <div className="max-w-3xl mx-auto mt-2.5 relative">
          <Search className="w-4 h-4 text-[#8B8BA3] absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search your orders by product or Order ID"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#F4F4F8] border border-[#EAEAF2] text-xs text-[#353543] focus:outline-none focus:bg-white focus:border-[#9F2089]"
          />
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-3 sm:px-6 py-3 flex-1 w-full">
        {loading && confirmedOrders.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#EAEAF2] p-8 text-center mt-4 text-xs text-[#616173]">
            Loading your orders...
          </div>
        ) : confirmedOrders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#EAEAF2] p-8 text-center mt-4 shadow-2xs">
            <div className="w-16 h-16 bg-[#FDF4FA] text-[#9F2089] rounded-full flex items-center justify-center mx-auto mb-3">
              <Package className="w-8 h-8" />
            </div>
            <h2 className="text-base font-bold text-[#353543]">No Orders Found</h2>
            <p className="text-xs text-[#616173] mt-1">
              {searchQuery
                ? "Try searching with a different product name or Order ID."
                : "You haven't placed any orders yet. Explore our latest deals!"}
            </p>
            <Link
              href="/"
              className="mt-5 inline-block bg-[#9F2089] hover:bg-[#570D48] text-white font-bold px-6 py-2.5 rounded-lg text-xs transition"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-2.5">
            {confirmedOrders.map((order) => {
              const firstItem = order.items[0];
              const extraCount = order.items.length - 1;
              return (
                <Link
                  key={order.id}
                  href={`/order-success?id=${encodeURIComponent(order.id)}`}
                  className="block bg-white rounded-xl border border-[#EAEAF2] p-3.5 shadow-2xs hover:border-[#9F2089]/40 transition"
                >
                  {/* Top Row: Order ID, Date, Paid Badge */}
                  <div className="flex items-center justify-between pb-2.5 border-b border-[#EAEAF2] text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-[#353543]">{order.id}</span>
                      <span className="text-[#8B8BA3] text-[11px]">{order.orderDate}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 bg-[#E8F8F2] text-[#038D63] border border-[#91E5BD] text-[10px] font-bold px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" />
                      {order.paymentStatus}
                    </span>
                  </div>

                  {/* Product Row */}
                  {firstItem && (
                    <div className="py-2.5 flex items-center gap-3 text-xs">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={firstItem.product.images[0]}
                        alt=""
                        className="w-14 h-14 rounded-lg object-cover border border-[#EAEAF2] flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-[#353543] line-clamp-1">
                          {firstItem.product.name}
                        </p>
                        <p className="text-[11px] text-[#616173] mt-0.5">
                          Size: {firstItem.selectedSize} • Qty: {firstItem.quantity}
                          {extraCount > 0 ? ` (+${extraCount} more)` : ""}
                        </p>
                        <p className="font-extrabold text-[#353543] mt-1">
                          ₹{order.totalAmount}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#8B8BA3] flex-shrink-0" />
                    </div>
                  )}

                  {/* Bottom Status Row */}
                  <div className="pt-2 border-t border-[#EAEAF2] flex items-center justify-between text-[11px]">
                    <div className="flex items-center gap-1.5 font-semibold text-[#038D63]">
                      <span className="w-2 h-2 rounded-full bg-[#038D63] inline-block" />
                      <span>{order.status}</span>
                    </div>
                    <span className="text-[#616173]">
                      Expected by <strong className="text-[#353543]">{order.estimatedDeliveryDate}</strong>
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
