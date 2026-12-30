"use client";

import React, { useMemo, useState } from "react";
import { Order } from "@/types";
import { ActionResult } from "@/context/CartContext";
import { Search, Package, RefreshCw } from "lucide-react";

interface OrdersManagerProps {
  orders: Order[];
  onUpdateStatus: (orderId: string, status: Order["status"]) => Promise<ActionResult>;
  onRefreshOrders: () => Promise<void>;
  onNotify: (type: "success" | "error", msg: string) => void;
}

const ALL_STATUSES: Order["status"][] = [
  "Ordered",
  "Shipped",
  "Near Delivery Hub",
  "Out for Delivery",
  "Delivered",
];

export default function OrdersManager({
  orders,
  onUpdateStatus,
  onRefreshOrders,
  onNotify,
}: OrdersManagerProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [paymentFilter, setPaymentFilter] = useState<string>("All");
  const [refreshing, setRefreshing] = useState(false);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== "All" && o.status !== statusFilter) return false;
      if (paymentFilter !== "All" && o.paymentMethod !== paymentFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          o.id.toLowerCase().includes(q) ||
          o.address.fullName.toLowerCase().includes(q) ||
          o.address.phone.includes(q) ||
          o.address.city.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, statusFilter, paymentFilter, search]);

  const handlePaymentStatusChange = async (
    orderId: string,
    paymentStatus: Order["paymentStatus"]
  ) => {
    try {
      const res = await fetch("/api/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, paymentStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        onNotify("error", data?.error || "Failed to update payment status");
        return;
      }
      onNotify("success", `Order ${orderId} marked as ${paymentStatus}`);
      await onRefreshOrders();
    } catch {
      onNotify("error", "Network error while updating payment status");
    }
  };

  const handleStatusChange = async (orderId: string, status: Order["status"]) => {
    const res = await onUpdateStatus(orderId, status);
    if (!res.success) {
      onNotify("error", res.error || "Failed to update order status");
      return;
    }
    onNotify("success", `Order ${orderId} updated to ${status}`);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await onRefreshOrders();
    setRefreshing(false);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-white rounded-xl border border-gray-200 p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search Order ID, customer name, phone, city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-xs bg-white"
          >
            <option value="All">All Statuses</option>
            {ALL_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-xs bg-white"
          >
            <option value="All">All Payments</option>
            <option value="paytm">Paytm</option>
            <option value="cod">COD</option>
          </select>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
          <span>Refresh Orders</span>
        </button>
      </div>

      {/* Orders List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
          <Package className="w-8 h-8 text-gray-300 mx-auto mb-2" />
          <p className="text-xs font-bold text-gray-800">No Orders Found</p>
          <p className="text-[11px] text-gray-400 mt-1">
            Customer orders placed via checkout or Paytm will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((ord) => (
            <div
              key={ord.id}
              className="bg-white rounded-xl border border-gray-200 p-4 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="text-xs flex-1 space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono font-bold text-gray-900">{ord.id}</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      ord.paymentMethod !== "paytm"
                        ? "bg-amber-50 text-amber-800"
                        : ord.paymentStatus === "PAID"
                        ? "bg-emerald-50 text-emerald-700"
                        : ord.paymentStatus === "FAILED"
                        ? "bg-red-50 text-red-700"
                        : "bg-blue-50 text-[#002E6E]"
                    }`}
                  >
                    {ord.paymentMethod === "paytm"
                      ? `Paytm (${ord.paymentStatus})`
                      : "COD"}
                  </span>
                  <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                    Ordered: {ord.orderDate}
                  </span>
                  {ord.paytmTransactionId && (
                    <span className="text-[10px] font-mono text-gray-400">
                      Txn: {ord.paytmTransactionId}
                    </span>
                  )}
                </div>

                <div>
                  <p className="font-semibold text-gray-900">
                    {ord.address.fullName} • +91 {ord.address.phone}
                  </p>
                  <p className="text-[11px] text-gray-500">
                    {ord.address.houseNumber}, {ord.address.roadName},{" "}
                    {ord.address.city}, {ord.address.state} - {ord.address.pincode}
                  </p>
                </div>

                <div className="pt-1 text-[11px] text-gray-700 space-y-0.5">
                  {ord.items.map((i, idx) => (
                    <p key={idx} className="truncate">
                      • {i.product.name} ({i.selectedSize} × {i.quantity}) — ₹
                      {i.product.price * i.quantity}
                    </p>
                  ))}
                </div>
              </div>

              <div className="flex lg:flex-col items-center lg:items-end justify-between pt-3 lg:pt-0 border-t lg:border-t-0 border-gray-100 gap-2">
                <div className="text-left lg:text-right">
                  <span className="text-base font-black text-gray-900 block">
                    ₹{ord.totalAmount}
                  </span>
                  <span className="text-[10px] text-gray-400">
                    Delivery fee: ₹{ord.deliveryFee || 0}
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap justify-end">
                  {ord.paymentMethod === "paytm" && ord.paymentStatus === "PENDING" && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handlePaymentStatusChange(ord.id, "PAID")}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer"
                      >
                        Mark Paid
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePaymentStatusChange(ord.id, "FAILED")}
                        className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold cursor-pointer"
                      >
                        Mark Failed
                      </button>
                    </div>
                  )}
                  <span className="text-[11px] text-gray-500">Status:</span>
                  <select
                    value={ord.status}
                    onChange={(e) =>
                      handleStatusChange(ord.id, e.target.value as Order["status"])
                    }
                    className="text-xs font-semibold border border-gray-200 bg-white rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#540945]"
                  >
                    {ALL_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
