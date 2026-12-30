"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import { useCart } from "@/context/CartContext";
import { Product, Order } from "@/types";
import { categoriesList } from "@/data/mockProducts";
import {
  Store,
  Plus,
  Trash2,
  DollarSign,
  Package,
  ShoppingBag,
  TrendingUp,
  X,
  ChevronRight,
  CheckCircle2,
  Clock,
  Truck,
  ArrowLeft,
} from "lucide-react";

export default function SupplierDashboard() {
  const { products, orders: contextOrders, storeConfig, addProduct, deleteProduct, updateOrderStatus } = useCart();
  const [allOrders, setAllOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    fetch("/api/orders", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && Array.isArray(data.orders)) {
          setAllOrders(data.orders);
        }
      })
      .catch(() => {});
  }, []);

  const orders = allOrders ?? contextOrders;

  const handleStatusChange = async (orderId: string, status: Order["status"]) => {
    const res = await updateOrderStatus(orderId, status);
    if (!res.success) {
      alert(res.error || "Please sign in via /admin to update orders.");
      return;
    }
    setAllOrders((prev) =>
      prev ? prev.map((o) => (o.id === orderId ? { ...o, status } : o)) : prev
    );
  };

  const [showAddModal, setShowAddModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"orders" | "catalog">("orders");

  // New product form
  const [newProd, setNewProd] = useState<Partial<Product>>({
    name: "",
    category: "Winter Collection",
    subcategory: "Winter Jackets",
    price: 399,
    mrp: 1299,
    fabric: "Fleece / Wool",
    color: "Black",
    images: ["https://images.unsplash.com/photo-1544923246-77307dd654cb?w=800"],
    sizes: ["M", "L", "XL"],
    description: "Cozy winter essential directly from manufacturer.",
    inStock: true,
  });

  const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProd.name || !newProd.price) {
      alert("Please fill in required product fields");
      return;
    }

    const created: Product = {
      id: "win-custom-" + Date.now(),
      name: newProd.name,
      category: newProd.category || storeConfig.categories[0]?.name || "Jackets & Coats",
      subcategory: newProd.subcategory || "Winter Wear",
      price: Number(newProd.price),
      mrp: Number(newProd.mrp) || Number(newProd.price) * 2,
      discount: Math.round(
        ((Number(newProd.mrp || 800) - Number(newProd.price)) /
          Number(newProd.mrp || 800)) *
          100
      ),
      rating: 4.5,
      ratingCount: 1,
      reviewCount: 1,
      deliveryFee: 0,
      deliveryDays: 2,
      sizes: newProd.sizes || ["Free Size"],
      images: newProd.images?.length
        ? newProd.images
        : [
            "https://images.unsplash.com/photo-1544923246-77307dd654cb?w=800",
          ],
      description: newProd.description || "Direct from manufacturer",
      fabric: newProd.fabric || "Cotton Fleece",
      pattern: "Solid",
      color: newProd.color || "Black",
      seller: {
        name: "My Supplier Store",
        rating: 4.9,
        followerCount: 250,
        productCount: products.length + 1,
      },
      inStock: true,
      isBestSeller: true,
    };

    const res = await addProduct(created);
    if (!res.success) {
      alert(res.error || "Please sign in at /admin to publish products.");
      return;
    }
    setShowAddModal(false);
    alert("New product published to catalog successfully!");
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-900 pb-16 md:pb-0">
      <Header />

      {/* Clean White Dashboard Container */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 flex-1 w-full">
        {/* Top Header Row */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-100 gap-3">
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="p-1.5 rounded-full hover:bg-gray-100 text-gray-600 transition md:hidden"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <div className="flex items-center gap-1.5">
                <Store className="w-4 h-4 text-[#540945]" />
                <h1 className="text-base sm:text-xl font-bold text-gray-900">
                  Seller Dashboard
                </h1>
              </div>
              <p className="text-[11px] text-gray-400">
                Meesho Supplier Hub • 0% Commission
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin"
              className="border border-[#540945] text-[#540945] hover:bg-[#FDF4FA] font-bold text-xs px-3 py-2 rounded-lg transition"
            >
              Open Full Admin Panel →
            </Link>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-[#540945] hover:bg-[#3D0632] text-white font-bold text-xs px-3.5 py-2 rounded-lg shadow-xs flex items-center gap-1.5 transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#FFA800]" />
              <span>Add Product</span>
            </button>
          </div>
        </div>

        {/* 4 Clean White Metrics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 mt-4">
          <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-gray-200 shadow-xs">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-[11px] font-semibold uppercase">Total Sales</span>
              <DollarSign className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-gray-900 mt-1">
              ₹{totalRevenue}
            </p>
            <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded">
              0% Deductions
            </span>
          </div>

          <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-gray-200 shadow-xs">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-[11px] font-semibold uppercase">Orders</span>
              <Package className="w-4 h-4 text-[#540945]" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-gray-900 mt-1">
              {orders.length}
            </p>
            <span className="text-[10px] text-gray-500">From buyers</span>
          </div>

          <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-gray-200 shadow-xs">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-[11px] font-semibold uppercase">Products</span>
              <ShoppingBag className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-gray-900 mt-1">
              {products.length}
            </p>
            <span className="text-[10px] text-blue-600 font-medium">In Catalog</span>
          </div>

          <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-gray-200 shadow-xs">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-[11px] font-semibold uppercase">Seller Rating</span>
              <TrendingUp className="w-4 h-4 text-[#FFA800]" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-gray-900 mt-1">
              4.9 ★
            </p>
            <span className="text-[10px] text-[#FFA800] font-bold">Top Rated</span>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="mt-6 flex border-b border-gray-200 text-xs font-bold">
          <button
            onClick={() => setActiveTab("orders")}
            className={`pb-2.5 px-3 transition border-b-2 cursor-pointer ${
              activeTab === "orders"
                ? "text-[#540945] border-[#540945]"
                : "text-gray-400 border-transparent hover:text-gray-700"
            }`}
          >
            Customer Orders ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab("catalog")}
            className={`pb-2.5 px-3 transition border-b-2 cursor-pointer ${
              activeTab === "catalog"
                ? "text-[#540945] border-[#540945]"
                : "text-gray-400 border-transparent hover:text-gray-700"
            }`}
          >
            Active Catalog ({products.length})
          </button>
        </div>

        {/* Orders Tab (Mobile Cards + Desktop Table) */}
        {activeTab === "orders" && (
          <div className="mt-4">
            {orders.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-200 p-8 text-center shadow-xs">
                <Package className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-xs font-bold text-gray-800">No Orders Placed Yet</p>
                <p className="text-[11px] text-gray-400 mt-1">
                  Place an order through the checkout or Paytm gateway to see it live here!
                </p>
                <Link
                  href="/"
                  className="mt-3 inline-block bg-[#540945] text-white text-xs font-bold px-4 py-2 rounded-lg"
                >
                  Browse Store
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="bg-white rounded-xl border border-gray-200 p-3.5 sm:p-4 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                  >
                    <div className="text-xs flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-gray-900">
                          {ord.id}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            ord.paymentMethod === "paytm"
                              ? "bg-blue-50 text-[#002E6E]"
                              : "bg-amber-50 text-amber-800"
                          }`}
                        >
                          {ord.paymentMethod === "paytm" ? "Paytm Paid" : "COD"}
                        </span>
                        <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                          {ord.orderDate}
                        </span>
                      </div>

                      <p className="font-semibold text-gray-800 mt-1.5">
                        {ord.address.fullName} • +91 {ord.address.phone}
                      </p>
                      <p className="text-[11px] text-gray-500">
                        {ord.address.city}, {ord.address.state} - {ord.address.pincode}
                      </p>

                      <div className="mt-2 text-[11px] text-gray-600 space-y-0.5">
                        {ord.items.map((i, idx) => (
                          <p key={idx} className="truncate">
                            • {i.product.name} ({i.selectedSize} × {i.quantity}) - ₹
                            {i.product.price * i.quantity}
                          </p>
                        ))}
                      </div>
                    </div>

                    {/* Status & Amount Action */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 gap-2">
                      <span className="text-sm font-black text-gray-900">
                        ₹{ord.totalAmount}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] text-gray-400">Status:</span>
                        <select
                          value={ord.status}
                          onChange={(e) =>
                            handleStatusChange(ord.id, e.target.value as Order["status"])
                          }
                          aria-label={`Update order ${ord.id} status`}
                          className="text-[11px] font-semibold border border-gray-200 bg-white rounded px-2 py-1 focus:border-[#540945]"
                        >
                          <option value="Ordered">Ordered</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Near Delivery Hub">Near Delivery Hub</option>
                          <option value="Out for Delivery">Out for Delivery</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Catalog Tab */}
        {activeTab === "catalog" && (
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {products.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-xl border border-gray-200 p-3 shadow-xs flex items-center justify-between gap-3"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.images[0]}
                  alt=""
                  className="w-14 h-16 rounded-lg object-cover border border-gray-100 flex-shrink-0"
                />
                <div className="flex-1 min-w-0 text-xs">
                  <p className="font-semibold text-gray-900 truncate">{p.name}</p>
                  <p className="text-[11px] text-gray-400">{p.category}</p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-bold text-gray-900">₹{p.price}</span>
                    <span className="text-[10px] text-gray-400 line-through">
                      ₹{p.mrp}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-600">
                      {p.discount}% off
                    </span>
                  </div>
                </div>
                <button
                  onClick={async () => {
                    const res = await deleteProduct(p.id);
                    if (!res.success) {
                      alert(res.error || "Please sign in at /admin to delete products.");
                    }
                  }}
                  className="p-2 text-gray-400 hover:text-red-500 transition cursor-pointer"
                  title="Remove from Catalog"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Add New Product Modal (Mobile-responsive white dialog) */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-3">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-xl relative max-h-[90vh] overflow-y-auto border border-gray-100">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-sm font-bold text-gray-900">Add Product to Store</h2>
            <p className="text-[11px] text-gray-400 mb-3">
              Direct supplier listing at 0% commission.
            </p>

            <form onSubmit={handleCreateProduct} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Winter Heavy Puffer Jacket"
                  value={newProd.name}
                  onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={newProd.category}
                    onChange={(e) =>
                      setNewProd({ ...newProd, category: e.target.value })
                    }
                    className="w-full px-2.5 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
                  >
                    {categoriesList.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Selling Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="399"
                    value={newProd.price}
                    onChange={(e) =>
                      setNewProd({ ...newProd, price: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Image URL
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={newProd.images?.[0] || ""}
                  onChange={(e) =>
                    setNewProd({ ...newProd, images: [e.target.value] })
                  }
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Fabric
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Fleece, Wool"
                    value={newProd.fabric}
                    onChange={(e) =>
                      setNewProd({ ...newProd, fabric: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Color
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Black, Brown"
                    value={newProd.color}
                    onChange={(e) =>
                      setNewProd({ ...newProd, color: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-[#540945] hover:bg-[#3D0632] text-white font-bold py-2.5 rounded-lg text-xs transition"
                >
                  Publish to Meesho
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 border border-gray-200 rounded-lg text-xs text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
      <BottomNav />
    </div>
  );
}
