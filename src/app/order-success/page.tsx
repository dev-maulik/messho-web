"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import { useCart } from "@/context/CartContext";
import { Order } from "@/types";
import { CheckCircle2, Package, MapPin, ArrowRight, ArrowLeft } from "lucide-react";

declare global {
  interface Window {
    AndroidApp?: {
      goHome?: () => void;
      showNotification?: (
        title: string,
        body: string,
        openPath?: string,
        imageUrl?: string
      ) => void;
    };
  }
}

function OrderSuccessInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id") || "MSH-100000";
  const { orders } = useCart();
  const [fetchedOrder, setFetchedOrder] = useState<Order | null>(null);

  const localOrder = orders.find((o) => o.id === id) || orders[0] || null;

  useEffect(() => {
    if (!id) return;
    fetch(`/api/orders?id=${encodeURIComponent(id)}`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && data.order) {
          setFetchedOrder(data.order);
          try {
            const raw = localStorage.getItem("meesho_my_order_ids");
            const ids: string[] = raw ? JSON.parse(raw) : [];
            if (!ids.includes(data.order.id)) {
              localStorage.setItem(
                "meesho_my_order_ids",
                JSON.stringify([data.order.id, ...ids])
              );
            }
          } catch {}
        }
      })
      .catch(() => {});
  }, [id]);

  const order = fetchedOrder || localOrder;

  useEffect(() => {
    if (!order) return;
    try {
      const notifiedKey = `meesho_notified_${order.id}`;
      if (sessionStorage.getItem(notifiedKey)) return;
      if (window.AndroidApp?.showNotification) {
        sessionStorage.setItem(notifiedKey, "1");
        const firstImage = order.items?.[0]?.product?.images?.[0] || "";
        window.AndroidApp.showNotification(
          `Order Confirmed: ${order.id}`,
          `₹${order.totalAmount} • Expected delivery by ${order.estimatedDeliveryDate}`,
          `/order-success?id=${encodeURIComponent(order.id)}`,
          firstImage
        );
      }
    } catch {}
  }, [order]);

  const TopBar = (
    <header className="sticky top-0 z-40 bg-white border-b border-[#EAEAF2] px-3 sm:px-6 py-3">
      <div className="max-w-3xl mx-auto flex items-center gap-3">
        <button
          onClick={() => router.push("/orders")}
          className="p-1 text-[#353543] hover:text-[#9F2089] cursor-pointer"
          aria-label="Go to orders"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-sm sm:text-base font-bold text-[#353543] uppercase">
          ORDER DETAILS
        </h1>
      </div>
    </header>
  );

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F5F5F7] pb-20 md:pb-0">
        {TopBar}
        <main className="max-w-md mx-auto px-4 py-16 flex-1 text-center flex flex-col items-center justify-center">
          <div className="w-16 h-16 bg-[#FDF4FA] text-[#9F2089] rounded-full flex items-center justify-center mb-4">
            <Package className="w-8 h-8" />
          </div>
          <h2 className="text-lg font-bold text-[#353543]">No Orders Yet</h2>
          <p className="text-xs text-[#616173] mt-1">
            You haven&apos;t placed any orders yet. Start shopping on Meesho!
          </p>
          <Link
            href="/"
            className="mt-5 bg-[#9F2089] hover:bg-[#570D48] text-white font-bold px-6 py-2.5 rounded-lg text-xs transition"
          >
            Start Shopping
          </Link>
        </main>
        <Footer />
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F7] pb-20 md:pb-0">
      {TopBar}

      <main className="max-w-3xl mx-auto px-3 sm:px-6 py-4 sm:py-8 flex-1 w-full">
        {/* Success Card */}
        <div className="bg-white rounded-2xl border border-[#EAEAF2] p-5 sm:p-8 text-center shadow-2xs">
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#E8F8F2] rounded-full flex items-center justify-center mx-auto mb-3 text-[#038D63]">
            <CheckCircle2 className="w-9 h-9 sm:w-10 sm:h-10" />
          </div>

          <h2 className="text-lg sm:text-2xl font-bold text-[#353543]">
            Order Placed Successfully!
          </h2>
          <p className="text-xs text-[#616173] mt-1">
            Thank you for shopping on Meesho. Free delivery is on the way!
          </p>

          <div className="mt-4 inline-flex items-center gap-2 sm:gap-3 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200 text-xs flex-wrap justify-center">
            <span className="text-gray-500">Order ID:</span>
            <span className="font-mono font-bold text-gray-900">{order?.id || id}</span>
            <span className="text-gray-300">|</span>
            <span className="text-gray-500">Payment:</span>
            <span className="font-semibold uppercase text-[#002E6E]">
              {order?.paymentMethod === "paytm"
                ? `Paytm (${order?.paymentStatus || "PAID"})`
                : "Online Payment"}
            </span>
          </div>

          {order?.paytmTransactionId && (
            <p className="text-[11px] text-gray-400 mt-1.5 font-mono">
              Paytm Ref: {order.paytmTransactionId}
            </p>
          )}

          {/* Delivery Timeline Tracker */}
          <div className="mt-6 pt-5 border-t border-gray-100 text-left">
            <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider mb-5">
              Shipment Tracker
            </h3>

            <div className="relative pl-6 space-y-5 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-emerald-500">
              <div className="relative">
                <div className="absolute -left-6 top-0 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white shadow-xs" />
                <p className="text-xs font-bold text-emerald-700">Order Placed & Confirmed</p>
                <p className="text-[11px] text-gray-500">{order?.orderDate || "Today"}</p>
              </div>

              <div className="relative">
                <div className="absolute -left-6 top-0 w-4 h-4 rounded-full bg-gray-300 border-2 border-white" />
                <p className="text-xs font-bold text-gray-700">Shipped from Warehouse</p>
                <p className="text-[11px] text-gray-400">Dispatch within 24 hours</p>
              </div>

              <div className="relative">
                <div className="absolute -left-6 top-0 w-4 h-4 rounded-full bg-gray-300 border-2 border-white" />
                <p className="text-xs font-bold text-gray-700">Out for Delivery</p>
                <p className="text-[11px] text-gray-400">By Meesho Express Logistics</p>
              </div>

              <div className="relative">
                <div className="absolute -left-6 top-0 w-4 h-4 rounded-full bg-gray-300 border-2 border-white" />
                <p className="text-xs font-bold text-gray-700">Delivered</p>
                <p className="text-[11px] text-emerald-600 font-semibold">
                  Expected by {order?.estimatedDeliveryDate || "in 2 days"}
                </p>
              </div>
            </div>
          </div>

          {/* Delivery Address Summary */}
          {order?.address && (
            <div className="mt-5 pt-5 border-t border-[#EAEAF2] text-left">
              <h3 className="text-xs font-bold text-[#353543] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#9F2089]" />
                Shipping To
              </h3>
              <div className="bg-[#F8F8FB] p-3.5 rounded-xl text-xs text-[#616173]">
                <p className="font-bold text-[#353543]">
                  {order.address.fullName} ({order.address.phone})
                </p>
                <p className="text-[#616173] mt-0.5">
                  {order.address.houseNumber}, {order.address.roadName}, {order.address.city} -{" "}
                  {order.address.pincode}
                </p>
              </div>
            </div>
          )}

          {/* Items Summary */}
          {order?.items && order.items.length > 0 && (
            <div className="mt-5 pt-5 border-t border-[#EAEAF2] text-left">
              <h3 className="text-xs font-bold text-[#353543] uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-[#9F2089]" />
                Ordered Items ({order.items.length})
              </h3>
              <div className="space-y-2">
                {order.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 text-xs bg-white p-2 rounded-lg border border-[#EAEAF2]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.product.images[0]}
                      alt=""
                      className="w-10 h-10 rounded object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-[#353543] truncate">
                        {item.product.name}
                      </p>
                      <p className="text-[#8B8BA3] text-[10px]">
                        Size: {item.selectedSize} | Qty: {item.quantity}
                      </p>
                    </div>
                    <span className="font-bold text-[#353543]">
                      ₹{item.product.price * item.quantity}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action CTA */}
          <div className="mt-6">
            <Link
              href="/"
              className="w-full bg-[#9F2089] hover:bg-[#570D48] text-white font-bold py-3 rounded-xl text-xs transition shadow-sm flex items-center justify-center gap-2"
            >
              <span>Continue Shopping</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-xs text-gray-500">
          Loading Order...
        </div>
      }
    >
      <OrderSuccessInner />
    </Suspense>
  );
}
