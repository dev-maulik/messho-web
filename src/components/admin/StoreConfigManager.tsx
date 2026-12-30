"use client";

import React, { useEffect, useState } from "react";
import { CouponConfig, PaytmGatewaySettings, StoreConfig } from "@/types";
import { ActionResult } from "@/context/CartContext";
import { DEFAULT_STORE_CONFIG } from "@/data/defaultConfig";
import { UPI_APP_OPTIONS } from "@/lib/upi";
import {
  Save,
  Plus,
  Trash2,
  RotateCcw,
  ArrowRight,
  Database,
  CreditCard,
  Tag,
  Sparkles,
  Store,
  Truck,
  KeyRound,
  Eye,
  EyeOff,
} from "lucide-react";

interface StoreConfigManagerProps {
  storeConfig: StoreConfig;
  supabaseConfigured: boolean;
  paytmConfigured: boolean;
  paytmEnvironment: string;
  onSaveConfig: (next: StoreConfig) => Promise<ActionResult>;
  onPaytmStatusChange?: (status: { configured: boolean; environment: string }) => void;
  onNotify: (type: "success" | "error", msg: string) => void;
}

export default function StoreConfigManager({
  storeConfig,
  supabaseConfigured,
  paytmConfigured,
  paytmEnvironment,
  onSaveConfig,
  onPaytmStatusChange,
  onNotify,
}: StoreConfigManagerProps) {
  const [draft, setDraft] = useState<StoreConfig>(storeConfig);
  const [saving, setSaving] = useState(false);

  const [gatewayDraft, setGatewayDraft] = useState<PaytmGatewaySettings>({
    mid: "",
    merchantKey: "",
    website: "WEBSTAGING",
    environment: paytmEnvironment === "PROD" ? "PROD" : "TEST",
    webhookSecret: "",
  });
  const [gatewayLoaded, setGatewayLoaded] = useState(false);
  const [showMerchantKey, setShowMerchantKey] = useState(false);
  const [showWebhookSecret, setShowWebhookSecret] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/paytm-config", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (!active || !data?.success || !data.settings) return;
        setGatewayDraft({
          mid: String(data.settings.mid || ""),
          merchantKey: String(data.settings.merchantKey || ""),
          website: String(data.settings.website || "WEBSTAGING"),
          environment: data.settings.environment === "PROD" ? "PROD" : "TEST",
          webhookSecret: String(data.settings.webhookSecret || ""),
        });
        setGatewayLoaded(true);
      })
      .catch(() => {
        if (active) setGatewayLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const [newCoupon, setNewCoupon] = useState<CouponConfig>({
    code: "",
    discountType: "flat",
    value: 50,
    minOrderAmount: 199,
    maxDiscount: 200,
    description: "",
    isActive: true,
  });

  const handleSaveAll = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      const res = await onSaveConfig(draft);
      if (!res.success) {
        onNotify("error", res.error || "Failed to save configuration");
        return;
      }

      if (gatewayLoaded) {
        const gwRes = await fetch("/api/admin/paytm-config", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(gatewayDraft),
        });
        const gwData = await gwRes.json();
        if (!gwRes.ok || !gwData?.success) {
          onNotify(
            "error",
            gwData?.error || "Store settings saved, but Paytm MID/Key failed to save"
          );
          return;
        }
        onPaytmStatusChange?.({
          configured: Boolean(gwData.paytmConfigured),
          environment: String(gwData.paytmEnvironment || gatewayDraft.environment),
        });
        onNotify(
          "success",
          res.warning ||
            gwData.warning ||
            "All store & Paytm merchant configurations saved and applied live!"
        );
        return;
      }

      onNotify(
        "success",
        res.warning || "All store configurations saved and applied live!"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAddCoupon = () => {
    const code = newCoupon.code.trim().toUpperCase();
    if (!code || newCoupon.value <= 0) {
      onNotify("error", "Enter a valid coupon code and discount value");
      return;
    }
    if (draft.coupons.some((c) => c.code.toUpperCase() === code)) {
      onNotify("error", `Coupon code ${code} already exists`);
      return;
    }
    setDraft({
      ...draft,
      coupons: [
        ...draft.coupons,
        {
          ...newCoupon,
          code,
          description:
            newCoupon.description.trim() ||
            (newCoupon.discountType === "percent"
              ? `${newCoupon.value}% off on orders ₹${newCoupon.minOrderAmount}+`
              : `Flat ₹${newCoupon.value} off on orders ₹${newCoupon.minOrderAmount}+`),
        },
      ],
    });
    setNewCoupon({
      code: "",
      discountType: "flat",
      value: 50,
      minOrderAmount: 199,
      maxDiscount: 200,
      description: "",
      isActive: true,
    });
  };

  const handleResetDefaults = async () => {
    if (!confirm("Reset store branding, banner, checkout, and coupons to defaults (keeps your categories)?")) {
      return;
    }
    const next: StoreConfig = {
      ...DEFAULT_STORE_CONFIG,
      categories: draft.categories,
    };
    setDraft(next);
    setSaving(true);
    const res = await onSaveConfig(next);
    setSaving(false);
    if (res.success) {
      onNotify("success", "Configuration reset to defaults.");
    } else {
      onNotify("error", res.error || "Reset failed");
    }
  };

  return (
    <form onSubmit={handleSaveAll} className="space-y-5">
      {/* Top Save Bar */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-gray-900">
            Store & App Configurations
          </h2>
          <p className="text-[11px] text-gray-500">
            Customize branding, homepage sale banner, coupons, delivery fees, payment modes, and default seller.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3 py-2 border border-gray-200 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-50 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
          <button
            type="submit"
            disabled={saving}
            className="bg-[#540945] hover:bg-[#3D0632] text-white font-bold text-xs px-4 py-2 rounded-lg inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5 text-[#FFA800]" />
            {saving ? "Saving..." : "Save All Configurations"}
          </button>
        </div>
      </div>

      {/* 1. Branding & Sale Banner */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-gray-100 pb-2.5">
          <Sparkles className="w-4 h-4 text-[#540945]" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-800">
            Branding & Homepage Sale Banner
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="block text-[11px] font-semibold text-gray-700 mb-1">
              Store Name
            </label>
            <input
              type="text"
              value={draft.storeName}
              onChange={(e) => setDraft({ ...draft, storeName: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-gray-700 mb-1">
              Store Subtitle (Header Tagline)
            </label>
            <input
              type="text"
              value={draft.storeSubtitle}
              onChange={(e) =>
                setDraft({ ...draft, storeSubtitle: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-200 rounded-lg"
            />
          </div>
        </div>

        <div className="pt-2 border-t border-gray-100 space-y-3 text-xs">
          <label className="flex items-center gap-2 font-semibold text-gray-800 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.saleBanner.enabled}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  saleBanner: { ...draft.saleBanner, enabled: e.target.checked },
                })
              }
              className="accent-[#540945] w-4 h-4"
            />
            Show Homepage Sale Banner
          </label>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Badge Line 1
              </label>
              <input
                type="text"
                value={draft.saleBanner.badgeLine1}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    saleBanner: {
                      ...draft.saleBanner,
                      badgeLine1: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Badge Line 2
              </label>
              <input
                type="text"
                value={draft.saleBanner.badgeLine2}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    saleBanner: {
                      ...draft.saleBanner,
                      badgeLine2: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Banner Headline
              </label>
              <input
                type="text"
                value={draft.saleBanner.title}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    saleBanner: { ...draft.saleBanner, title: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-gray-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Offer Highlight
              </label>
              <input
                type="text"
                value={draft.saleBanner.subtitle}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    saleBanner: { ...draft.saleBanner, subtitle: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-gray-200 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Gradient Start
              </label>
              <input
                type="color"
                value={draft.saleBanner.gradientFrom}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    saleBanner: {
                      ...draft.saleBanner,
                      gradientFrom: e.target.value,
                    },
                  })
                }
                className="w-full h-9 rounded-lg border border-gray-200 cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Gradient Middle
              </label>
              <input
                type="color"
                value={draft.saleBanner.gradientVia}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    saleBanner: {
                      ...draft.saleBanner,
                      gradientVia: e.target.value,
                    },
                  })
                }
                className="w-full h-9 rounded-lg border border-gray-200 cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Gradient End
              </label>
              <input
                type="color"
                value={draft.saleBanner.gradientTo}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    saleBanner: {
                      ...draft.saleBanner,
                      gradientTo: e.target.value,
                    },
                  })
                }
                className="w-full h-9 rounded-lg border border-gray-200 cursor-pointer"
              />
            </div>
          </div>

          {/* Live Banner Preview */}
          {draft.saleBanner.enabled && (
            <div
              style={{
                background: `linear-gradient(to right, ${draft.saleBanner.gradientFrom}, ${draft.saleBanner.gradientVia}, ${draft.saleBanner.gradientTo})`,
              }}
              className="rounded-xl px-3 py-2.5 text-white flex items-center justify-between gap-2 shadow-xs"
            >
              <div className="bg-[#FFC700] text-[#6D071A] text-[9px] font-black px-2 py-1 rounded-md leading-tight text-center uppercase flex-shrink-0">
                {draft.saleBanner.badgeLine1}
                <br />
                {draft.saleBanner.badgeLine2}
              </div>
              <div className="text-center flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-black tracking-wide truncate">
                  {draft.saleBanner.title}
                </p>
                <p className="text-[11px] font-extrabold text-[#FFC700]">
                  {draft.saleBanner.subtitle}
                </p>
              </div>
              <div className="w-7 h-7 rounded-full bg-white text-[#6D071A] flex items-center justify-center flex-shrink-0">
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2. Coupons & Discount Rules */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-gray-100 pb-2.5">
          <Tag className="w-4 h-4 text-[#540945]" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-800">
            Coupons & Offers ({draft.coupons.length})
          </h3>
        </div>

        <div className="space-y-2">
          {draft.coupons.map((coupon) => (
            <div
              key={coupon.code}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border border-gray-200 rounded-lg p-3 text-xs"
            >
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono font-black text-[#540945] bg-[#FDF4FA] px-2 py-0.5 rounded">
                    {coupon.code}
                  </span>
                  <span className="font-semibold text-gray-800">
                    {coupon.discountType === "percent"
                      ? `${coupon.value}% OFF${coupon.maxDiscount ? ` (up to ₹${coupon.maxDiscount})` : ""}`
                      : `Flat ₹${coupon.value} OFF`}
                  </span>
                  <span className="text-[11px] text-gray-500">
                    Min order: ₹{coupon.minOrderAmount}
                  </span>
                </div>
                <p className="text-[11px] text-gray-500 mt-1">{coupon.description}</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      coupons: draft.coupons.map((c) =>
                        c.code === coupon.code ? { ...c, isActive: !c.isActive } : c
                      ),
                    })
                  }
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-pointer ${
                    coupon.isActive
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-gray-50 text-gray-500 border-gray-200"
                  }`}
                >
                  {coupon.isActive ? "Active" : "Paused"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      coupons: draft.coupons.filter((c) => c.code !== coupon.code),
                    })
                  }
                  className="p-1.5 text-gray-400 hover:text-red-600 cursor-pointer"
                  title="Delete coupon"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add Coupon Row */}
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs items-end">
          <div>
            <label className="block text-[10px] font-semibold text-gray-600 mb-1">
              Code
            </label>
            <input
              type="text"
              placeholder="WINTER20"
              value={newCoupon.code}
              onChange={(e) =>
                setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })
              }
              className="w-full px-2.5 py-2 border border-gray-200 rounded-lg bg-white uppercase font-mono"
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold text-gray-600 mb-1">
              Type
            </label>
            <select
              value={newCoupon.discountType}
              onChange={(e) =>
                setNewCoupon({
                  ...newCoupon,
                  discountType: e.target.value as "flat" | "percent",
                })
              }
              className="w-full px-2 py-2 border border-gray-200 rounded-lg bg-white"
            >
              <option value="flat">Flat (₹)</option>
              <option value="percent">Percent (%)</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-semibold text-gray-600 mb-1">
              Value
            </label>
            <input
              type="number"
              min={1}
              value={newCoupon.value}
              onChange={(e) =>
                setNewCoupon({ ...newCoupon, value: Number(e.target.value) })
              }
              className="w-full px-2.5 py-2 border border-gray-200 rounded-lg bg-white"
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold text-gray-600 mb-1">
              Min Order (₹)
            </label>
            <input
              type="number"
              min={0}
              value={newCoupon.minOrderAmount}
              onChange={(e) =>
                setNewCoupon({
                  ...newCoupon,
                  minOrderAmount: Number(e.target.value),
                })
              }
              className="w-full px-2.5 py-2 border border-gray-200 rounded-lg bg-white"
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold text-gray-600 mb-1">
              Description
            </label>
            <input
              type="text"
              placeholder="Optional note"
              value={newCoupon.description}
              onChange={(e) =>
                setNewCoupon({ ...newCoupon, description: e.target.value })
              }
              className="w-full px-2.5 py-2 border border-gray-200 rounded-lg bg-white"
            />
          </div>
          <button
            type="button"
            onClick={handleAddCoupon}
            className="bg-[#540945] hover:bg-[#3D0632] text-white font-bold py-2 px-3 rounded-lg inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </div>
      </div>

      {/* 3. Checkout, Delivery & Default Seller */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 space-y-3 text-xs">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-2.5">
            <Truck className="w-4 h-4 text-[#540945]" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-800">
              Checkout, Delivery & Payments
            </h3>
          </div>

          <div className="flex flex-wrap gap-4 pt-1">
            <label className="flex items-center gap-2 font-semibold text-gray-800 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.checkout.enablePaytm}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    checkout: { ...draft.checkout, enablePaytm: e.target.checked },
                  })
                }
                className="accent-[#540945] w-4 h-4"
              />
              Enable Online UPI Payments (GPay, PhonePe, Paytm, All UPI)
            </label>
            <label className="flex items-center gap-2 font-semibold text-gray-800 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.checkout.enableCod}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    checkout: { ...draft.checkout, enableCod: e.target.checked },
                  })
                }
                className="accent-[#540945] w-4 h-4"
              />
              Enable Cash on Delivery (COD)
            </label>
          </div>

          <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-gray-700">
                Show UPI Payment Options at Checkout
              </span>
              <span className="text-[10px] text-gray-500">
                Toggle GPay, PhonePe, Paytm &amp; All UPI
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {UPI_APP_OPTIONS.map((opt) => {
                const checked = draft.checkout.enabledUpiApps?.[opt.id] ?? true;
                return (
                  <label
                    key={opt.id}
                    className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition ${
                      !draft.checkout.enablePaytm
                        ? "opacity-50 bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
                        : checked
                        ? "bg-white border-[#540945]/40 text-gray-900 shadow-2xs"
                        : "bg-gray-100/70 border-gray-200 text-gray-400"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={!draft.checkout.enablePaytm}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          checkout: {
                            ...draft.checkout,
                            enabledUpiApps: {
                              ...DEFAULT_STORE_CONFIG.checkout.enabledUpiApps,
                              ...(draft.checkout.enabledUpiApps || {}),
                              [opt.id]: e.target.checked,
                            },
                          },
                        })
                      }
                      className="accent-[#540945] w-4 h-4"
                    />
                    <span
                      style={{ color: checked && draft.checkout.enablePaytm ? opt.accentColor : undefined }}
                      className="font-bold truncate"
                    >
                      {opt.name}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="col-span-2">
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Paytm Merchant UPI ID (for GPay, PhonePe, Paytm & All UPI)
              </label>
              <input
                type="text"
                placeholder="e.g. paytmqr281005050101...@paytm"
                value={draft.checkout.paytmMerchantUpiId}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    checkout: {
                      ...draft.checkout,
                      paytmMerchantUpiId: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-200 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Merchant Display Name
              </label>
              <input
                type="text"
                placeholder="Meesho Store"
                value={draft.checkout.paytmMerchantName}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    checkout: {
                      ...draft.checkout,
                      paytmMerchantName: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-200 rounded-lg"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 font-semibold text-gray-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.checkout.requireUtrOnUpi}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      checkout: {
                        ...draft.checkout,
                        requireUtrOnUpi: e.target.checked,
                      },
                    })
                  }
                  className="accent-[#540945] w-4 h-4"
                />
                Require UTR No. on UPI (Off = 5-min auto-detect)
              </label>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Default Delivery Fee (₹)
              </label>
              <input
                type="number"
                min={0}
                value={draft.checkout.defaultDeliveryFee}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    checkout: {
                      ...draft.checkout,
                      defaultDeliveryFee: Number(e.target.value),
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Free Delivery Above (₹, 0 = always)
              </label>
              <input
                type="number"
                min={0}
                value={draft.checkout.freeDeliveryAbove}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    checkout: {
                      ...draft.checkout,
                      freeDeliveryAbove: Number(e.target.value),
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Estimated Delivery Days
              </label>
              <input
                type="number"
                min={1}
                value={draft.checkout.defaultDeliveryDays}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    checkout: {
                      ...draft.checkout,
                      defaultDeliveryDays: Number(e.target.value),
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Min Order Amount (₹)
              </label>
              <input
                type="number"
                min={0}
                value={draft.checkout.minOrderAmount}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    checkout: {
                      ...draft.checkout,
                      minOrderAmount: Number(e.target.value),
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-200 rounded-lg"
              />
            </div>
          </div>

          {/* Paytm Merchant Gateway Credentials (Server-side only) */}
          <div className="pt-3 mt-1 border-t border-gray-100 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-[#002E6E]" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-gray-800">
                  Paytm Merchant Gateway (MID &amp; Key)
                </span>
              </div>
              <span className="text-[10px] text-gray-500">
                Stored privately on server
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Paytm Merchant ID (MID)
                </label>
                <input
                  type="text"
                  placeholder="e.g. XXXXXX1234567890"
                  value={gatewayDraft.mid}
                  onChange={(e) =>
                    setGatewayDraft({ ...gatewayDraft, mid: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Paytm Merchant Key
                </label>
                <div className="relative">
                  <input
                    type={showMerchantKey ? "text" : "password"}
                    placeholder="Enter secret merchant key"
                    value={gatewayDraft.merchantKey}
                    onChange={(e) =>
                      setGatewayDraft({
                        ...gatewayDraft,
                        merchantKey: e.target.value,
                      })
                    }
                    className="w-full pl-3 pr-9 py-2 border border-gray-200 rounded-lg font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowMerchantKey((v) => !v)}
                    className="absolute right-2.5 top-2 text-gray-400 hover:text-gray-700 cursor-pointer"
                    aria-label={showMerchantKey ? "Hide merchant key" : "Show merchant key"}
                  >
                    {showMerchantKey ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Paytm Environment
                </label>
                <select
                  value={gatewayDraft.environment}
                  onChange={(e) => {
                    const nextEnv = e.target.value === "PROD" ? "PROD" : "TEST";
                    const nextWebsite =
                      gatewayDraft.website === "WEBSTAGING" && nextEnv === "PROD"
                        ? "DEFAULT"
                        : gatewayDraft.website === "DEFAULT" && nextEnv === "TEST"
                        ? "WEBSTAGING"
                        : gatewayDraft.website;
                    setGatewayDraft({
                      ...gatewayDraft,
                      environment: nextEnv,
                      website: nextWebsite,
                    });
                  }}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white"
                >
                  <option value="TEST">TEST (Staging)</option>
                  <option value="PROD">PROD (Live Production)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Paytm Website Name
                </label>
                <input
                  type="text"
                  placeholder="DEFAULT or WEBSTAGING"
                  value={gatewayDraft.website}
                  onChange={(e) =>
                    setGatewayDraft({ ...gatewayDraft, website: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Webhook Secret (Optional, for auto-detect SMS/Paytm forwarder)
                </label>
                <div className="relative">
                  <input
                    type={showWebhookSecret ? "text" : "password"}
                    placeholder="Optional secret sent in x-webhook-secret header"
                    value={gatewayDraft.webhookSecret}
                    onChange={(e) =>
                      setGatewayDraft({
                        ...gatewayDraft,
                        webhookSecret: e.target.value,
                      })
                    }
                    className="w-full pl-3 pr-9 py-2 border border-gray-200 rounded-lg font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowWebhookSecret((v) => !v)}
                    className="absolute right-2.5 top-2 text-gray-400 hover:text-gray-700 cursor-pointer"
                    aria-label={showWebhookSecret ? "Hide webhook secret" : "Show webhook secret"}
                  >
                    {showWebhookSecret ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Default Seller & Integration Status */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 space-y-3 text-xs">
            <div className="flex items-center gap-2 border-b border-gray-100 pb-2.5">
              <Store className="w-4 h-4 text-[#540945]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-800">
                Default Seller Profile
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Default Store / Seller Name
                </label>
                <input
                  type="text"
                  value={draft.defaultSeller.name}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      defaultSeller: {
                        ...draft.defaultSeller,
                        name: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Default Rating
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={1}
                  max={5}
                  value={draft.defaultSeller.rating}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      defaultSeller: {
                        ...draft.defaultSeller,
                        rating: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Followers Count
                </label>
                <input
                  type="number"
                  min={0}
                  value={draft.defaultSeller.followerCount}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      defaultSeller: {
                        ...draft.defaultSeller,
                        followerCount: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* Environment Integration Status */}
          <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 space-y-2.5 text-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-800 border-b border-gray-100 pb-2">
              Environment & Integration Status
            </h3>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-gray-700 font-medium">
                <Database className="w-4 h-4 text-[#540945]" />
                Supabase Database & Storage
              </span>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                  supabaseConfigured
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-amber-50 text-amber-800 border border-amber-200"
                }`}
              >
                {supabaseConfigured ? "Connected" : "Local Fallback Mode"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-gray-700 font-medium">
                <CreditCard className="w-4 h-4 text-[#002E6E]" />
                Paytm Gateway ({paytmEnvironment})
              </span>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                  paytmConfigured
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-blue-50 text-[#002E6E] border border-blue-200"
                }`}
              >
                {paytmConfigured ? "Credentials Configured" : "Sandbox Simulator"}
              </span>
            </div>
            <p className="text-[11px] text-gray-400 pt-1">
              Set <code className="bg-gray-100 px-1 rounded">ADMIN_PASSWORD</code>,{" "}
              <code className="bg-gray-100 px-1 rounded">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
              <code className="bg-gray-100 px-1 rounded">SUPABASE_SERVICE_ROLE_KEY</code>, and{" "}
              <code className="bg-gray-100 px-1 rounded">PAYTM_MID</code> in{" "}
              <code className="bg-gray-100 px-1 rounded">.env.local</code> for production.
            </p>
          </div>
        </div>
      </div>
    </form>
  );
}
