"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import { useCart } from "@/context/CartContext";
import { Order } from "@/types";
import { CheckCircle2, Package, MapPin, ArrowRight } from "lucide-react";

function OrderSuccessInner() {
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
        }
      })
      .catch(() => {});
  }, [id]);

  const order = fetchedOrder || localOrder;

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col bg-white pb-16 md:pb-0">
        <Header />
        <main className="max-w-md mx-auto px-4 py-16 flex-1 text-center flex flex-col items-center justify-center">
          <div className="w-16 h-16 bg-amber-50 text-[#540945] rounded-full flex items-center justify-center mb-4">
            <Package className="w-8 h-8" />
          </div>
          <h1 className="text-lg font-bold text-gray-900">No Orders Yet</h1>
          <p className="text-xs text-gray-500 mt-1">
            You haven&apos;t placed any orders yet. Explore our Winter Collection!
          </p>
          <Link
            href="/"
            className="mt-5 bg-[#540945] hover:bg-[#3D0632] text-white font-bold px-6 py-2.5 rounded-lg text-xs transition"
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
    <div className="min-h-screen flex flex-col bg-white pb-16 md:pb-0">
      <Header />

      <main className="max-w-3xl mx-auto px-3 sm:px-6 py-6 sm:py-10 flex-1 w-full">
        {/* Success Card */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-8 text-center shadow-xs">
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-3 text-emerald-600">
            <CheckCircle2 className="w-9 h-9 sm:w-10 sm:h-10" />
          </div>

          <h1 className="text-lg sm:text-2xl font-bold text-gray-900">
            Winter Order Placed Successfully!
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Thank you for shopping on Meesho Winter Collection. Free delivery is on the way!
          </p>

          <div className="mt-4 inline-flex items-center gap-2 sm:gap-3 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200 text-xs">
            <span className="text-gray-500">Order ID:</span>
            <span className="font-mono font-bold text-gray-900">{order?.id || id}</span>
            <span className="text-gray-300">|</span>
            <span className="text-gray-500">Payment:</span>
            <span className="font-semibold uppercase text-[#002E6E]">
              {order?.paymentMethod === "paytm"
                ? `Paytm (${order?.paymentStatus || "PAID"})`
                : "Cash on Delivery"}
            </span>
          </div>

          {order?.paytmTransactionId && (
            <p className="text-[11px] text-gray-400 mt-1 font-mono">
              Paytm Ref: {order.paytmTransactionId}
            </p>
          )}

          {/* Delivery Timeline Tracker */}
          <div className="mt-6 pt-5 border-t border-gray-100 text-left">
            <h2 className="text-xs font-bold text-gray-800 uppercase tracking-wider mb-5">
              Winter Shipment Tracker
            </h2>

            <div className="relative pl-6 space-y-5 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-emerald-500">
              <div className="relative">
                <div className="absolute -left-6 top-0 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white shadow-xs" />
                <p className="text-xs font-bold text-emerald-700">Order Placed & Confirmed</p>
                <p className="text-[11px] text-gray-500">{order?.orderDate || "Today"}</p>
              </div>

              <div className="relative">
                <div className="absolute -left-6 top-0 w-4 h-4 rounded-full bg-gray-300 border-2 border-white" />
                <p className="text-xs font-bold text-gray-700">Shipped from Winter Warehouse</p>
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
            <div className="mt-5 pt-5 border-t border-gray-100 text-left">
              <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#540945]" />
                Shipping To
              </h3>
              <div className="bg-gray-50 p-3.5 rounded-xl text-xs text-gray-700">
                <p className="font-bold text-gray-900">
                  {order.address.fullName} ({order.address.phone})
                </p>
                <p className="text-gray-600 mt-0.5">
                  {order.address.houseNumber}, {order.address.roadName}, {order.address.city} -{" "}
                  {order.address.pincode}
                </p>
              </div>
            </div>
          )}

          {/* Items Summary */}
          {order?.items && order.items.length > 0 && (
            <div className="mt-5 pt-5 border-t border-gray-100 text-left">
              <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-[#540945]" />
                Winter Items ({order.items.length})
              </h3>
              <div className="space-y-2">
                {order.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 text-xs bg-white p-2 rounded-lg border border-gray-100"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.product.images[0]}
                      alt=""
                      className="w-10 h-12 rounded object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 truncate">
                        {item.product.name}
                      </p>
                      <p className="text-gray-400 text-[10px]">
                        Size: {item.selectedSize} | Qty: {item.quantity}
                      </p>
                    </div>
                    <span className="font-bold text-gray-900">
                      ₹{item.product.price * item.quantity}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action CTAs */}
          <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
            <Link
              href="/"
              className="flex-1 bg-[#540945] hover:bg-[#3D0632] text-white font-bold py-3 rounded-xl text-xs transition shadow-sm flex items-center justify-center gap-2"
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
