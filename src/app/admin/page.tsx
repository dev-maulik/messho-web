"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { Order } from "@/types";
import MeeshoLogo from "@/components/MeeshoLogo";
import AdminLogin from "@/components/admin/AdminLogin";
import ProductsManager from "@/components/admin/ProductsManager";
import CategoriesManager from "@/components/admin/CategoriesManager";
import OrdersManager from "@/components/admin/OrdersManager";
import StoreConfigManager from "@/components/admin/StoreConfigManager";
import {
  LayoutDashboard,
  ShoppingBag,
  Grid,
  Package,
  Settings,
  LogOut,
  ExternalLink,
  DollarSign,
  Tag,
  CheckCircle2,
  AlertTriangle,
  X,
  RefreshCw,
} from "lucide-react";

type AdminTab = "overview" | "products" | "categories" | "orders" | "config";

interface SessionState {
  loading: boolean;
  authenticated: boolean;
  usingDefaultPassword: boolean;
  supabaseConfigured: boolean;
  paytmConfigured: boolean;
  paytmEnvironment: string;
}

export default function AdminPage() {
  const {
    products,
    storeConfig,
    orders: contextOrders,
    addProduct,
    updateProduct,
    deleteProduct,
    updateStoreConfig,
    updateOrderStatus,
    refreshProducts,
    refreshConfig,
  } = useCart();

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [syncingCatalog, setSyncingCatalog] = useState(false);
  const [serverOrders, setServerOrders] = useState<Order[] | null>(null);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    msg: string;
  } | null>(null);

  const [session, setSession] = useState<SessionState>({
    loading: true,
    authenticated: false,
    usingDefaultPassword: true,
    supabaseConfigured: false,
    paytmConfigured: false,
    paytmEnvironment: "TEST",
  });

  const notify = useCallback((type: "success" | "error", msg: string) => {
    setToast({ type, msg });
    setTimeout(() => {
      setToast((prev) => (prev?.msg === msg ? null : prev));
    }, 4000);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/session", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setSession({
          loading: false,
          authenticated: Boolean(data?.authenticated),
          usingDefaultPassword: Boolean(data?.usingDefaultPassword ?? true),
          supabaseConfigured: Boolean(data?.supabaseConfigured),
          paytmConfigured: Boolean(data?.paytmConfigured),
          paytmEnvironment: String(data?.paytmEnvironment || "TEST"),
        });
      })
      .catch(() => {
        if (active) setSession((prev) => ({ ...prev, loading: false }));
      });
    return () => {
      active = false;
    };
  }, []);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      const data = await res.json();
      if (data?.success && Array.isArray(data.orders)) {
        setServerOrders(data.orders);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!session.authenticated) return;
    let active = true;
    fetch("/api/orders", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (active && data?.success && Array.isArray(data.orders)) {
          setServerOrders(data.orders);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [session.authenticated]);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setSession((prev) => ({ ...prev, authenticated: false }));
  };

  const handleSyncCatalog = async () => {
    setSyncingCatalog(true);
    try {
      const res = await fetch("/api/admin/sync-catalog", { method: "POST" });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        notify("error", data?.error || "Failed to sync catalog");
        return;
      }
      await Promise.all([refreshProducts(), refreshConfig()]);
      notify("success", `Synced ${data.count || 430} reference products & categories!`);
    } catch {
      notify("error", "Network error syncing catalog");
    } finally {
      setSyncingCatalog(false);
    }
  };

  if (session.loading) {
    return (
      <div className="min-h-screen bg-[#F5F5F7] flex items-center justify-center text-xs text-gray-500">
        Checking admin session...
      </div>
    );
  }

  if (!session.authenticated) {
    return (
      <AdminLogin
        usingDefaultPassword={session.usingDefaultPassword}
        onSuccess={() => {
          setSession((prev) => ({ ...prev, authenticated: true }));
        }}
      />
    );
  }

  const orders = serverOrders && serverOrders.length > 0 ? serverOrders : contextOrders;
  const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const activeCategoriesCount = storeConfig.categories.filter((c) => c.isActive).length;
  const activeCouponsCount = storeConfig.coupons.filter((c) => c.isActive).length;

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    {
      id: "overview",
      label: "Overview",
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: "products",
      label: "Products",
      icon: <ShoppingBag className="w-4 h-4" />,
      badge: products.length,
    },
    {
      id: "categories",
      label: "Categories",
      icon: <Grid className="w-4 h-4" />,
      badge: storeConfig.categories.length,
    },
    {
      id: "orders",
      label: "Orders",
      icon: <Package className="w-4 h-4" />,
      badge: orders.length,
    },
    {
      id: "config",
      label: "Configurations",
      icon: <Settings className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-gray-900 flex flex-col">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 px-3 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <MeeshoLogo size="sm" variant="badge" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-extrabold text-gray-900">
                  Meesho Admin Panel
                </h1>
                <span className="text-[10px] font-bold bg-[#FDF4FA] text-[#540945] px-2 py-0.5 rounded-full border border-[#540945]/20 hidden sm:inline-block">
                  {session.supabaseConfigured ? "Supabase Live" : "Local Mode"}
                </span>
              </div>
              <p className="text-[11px] text-gray-500 hidden sm:block">
                Manage products, categories, coupons, orders & storefront settings
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSyncCatalog}
              disabled={syncingCatalog}
              className="px-3 py-1.5 bg-[#9F2089] hover:bg-[#570D48] text-white rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncingCatalog ? "animate-spin" : ""}`} />
              <span>{syncingCatalog ? "Syncing..." : "Sync Listing (430)"}</span>
            </button>
            <Link
              href="/"
              className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50 inline-flex items-center gap-1.5"
            >
              <span>View Store</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto mt-3 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                  active
                    ? "bg-[#540945] text-white shadow-xs"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-white text-gray-700"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm">
          <div
            className={`rounded-xl px-4 py-3 shadow-lg border text-xs font-semibold flex items-center gap-2 ${
              toast.type === "success"
                ? "bg-emerald-900 text-white border-emerald-700"
                : "bg-red-900 text-white border-red-700"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            )}
            <span className="flex-1">{toast.msg}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="opacity-75 hover:opacity-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto w-full px-3 sm:px-6 py-5 flex-1">
        {activeTab === "overview" && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
                <div className="flex items-center justify-between text-gray-400">
                  <span className="text-[11px] font-semibold uppercase">
                    Total Revenue
                  </span>
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-2xl font-black text-gray-900 mt-1">
                  ₹{totalRevenue.toLocaleString("en-IN")}
                </p>
                <span className="text-[10px] text-emerald-700 font-semibold">
                  Across {orders.length} orders
                </span>
              </div>

              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
                <div className="flex items-center justify-between text-gray-400">
                  <span className="text-[11px] font-semibold uppercase">
                    Products
                  </span>
                  <ShoppingBag className="w-4 h-4 text-[#540945]" />
                </div>
                <p className="text-2xl font-black text-gray-900 mt-1">
                  {products.length}
                </p>
                <span className="text-[10px] text-gray-500">
                  {products.filter((p) => p.inStock).length} in stock
                </span>
              </div>

              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
                <div className="flex items-center justify-between text-gray-400">
                  <span className="text-[11px] font-semibold uppercase">
                    Categories
                  </span>
                  <Grid className="w-4 h-4 text-blue-600" />
                </div>
                <p className="text-2xl font-black text-gray-900 mt-1">
                  {activeCategoriesCount}
                </p>
                <span className="text-[10px] text-gray-500">
                  {storeConfig.categories.length} total configured
                </span>
              </div>

              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
                <div className="flex items-center justify-between text-gray-400">
                  <span className="text-[11px] font-semibold uppercase">
                    Active Coupons
                  </span>
                  <Tag className="w-4 h-4 text-[#FFA800]" />
                </div>
                <p className="text-2xl font-black text-gray-900 mt-1">
                  {activeCouponsCount}
                </p>
                <span className="text-[10px] text-gray-500">
                  COD {storeConfig.checkout.enableCod ? "On" : "Off"} • Paytm{" "}
                  {storeConfig.checkout.enablePaytm ? "On" : "Off"}
                </span>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <button
                type="button"
                onClick={() => setActiveTab("products")}
                className="bg-white hover:border-[#540945] border border-gray-200 rounded-xl p-4 text-left transition cursor-pointer"
              >
                <p className="text-xs font-bold text-[#540945]">Manage Products →</p>
                <p className="text-[11px] text-gray-500 mt-1">
                  Add, edit, upload images, set sizes & toggle stock.
                </p>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("categories")}
                className="bg-white hover:border-[#540945] border border-gray-200 rounded-xl p-4 text-left transition cursor-pointer"
              >
                <p className="text-xs font-bold text-[#540945]">
                  Categories & Subcategories →
                </p>
                <p className="text-[11px] text-gray-500 mt-1">
                  Reorder tiles, upload category icons & edit submenus.
                </p>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("orders")}
                className="bg-white hover:border-[#540945] border border-gray-200 rounded-xl p-4 text-left transition cursor-pointer"
              >
                <p className="text-xs font-bold text-[#540945]">Fulfill Orders →</p>
                <p className="text-[11px] text-gray-500 mt-1">
                  Track customer orders and update shipment status.
                </p>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("config")}
                className="bg-white hover:border-[#540945] border border-gray-200 rounded-xl p-4 text-left transition cursor-pointer"
              >
                <p className="text-xs font-bold text-[#540945]">
                  Store Configurations →
                </p>
                <p className="text-[11px] text-gray-500 mt-1">
                  Edit banners, coupons, delivery fees, COD & Paytm toggles.
                </p>
              </button>
            </div>
          </div>
        )}

        {activeTab === "products" && (
          <ProductsManager
            products={products}
            storeConfig={storeConfig}
            onAddProduct={addProduct}
            onUpdateProduct={updateProduct}
            onDeleteProduct={deleteProduct}
            onNotify={notify}
          />
        )}

        {activeTab === "categories" && (
          <CategoriesManager
            storeConfig={storeConfig}
            products={products}
            onSaveConfig={updateStoreConfig}
            onNotify={notify}
          />
        )}

        {activeTab === "orders" && (
          <OrdersManager
            orders={orders}
            onUpdateStatus={async (orderId, status) => {
              const res = await updateOrderStatus(orderId, status);
              if (res.success) {
                setServerOrders((prev) =>
                  prev
                    ? prev.map((o) => (o.id === orderId ? { ...o, status } : o))
                    : prev
                );
              }
              return res;
            }}
            onRefreshOrders={fetchOrders}
            onNotify={notify}
          />
        )}

        {activeTab === "config" && (
          <StoreConfigManager
            key={storeConfig.updatedAt || "default"}
            storeConfig={storeConfig}
            supabaseConfigured={session.supabaseConfigured}
            paytmConfigured={session.paytmConfigured}
            paytmEnvironment={session.paytmEnvironment}
            onSaveConfig={updateStoreConfig}
            onPaytmStatusChange={({ configured, environment }) =>
              setSession((prev) => ({
                ...prev,
                paytmConfigured: configured,
                paytmEnvironment: environment,
              }))
            }
            onNotify={notify}
          />
        )}
      </main>
    </div>
  );
}
