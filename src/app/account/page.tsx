"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import CartDrawer from "@/components/CartDrawer";
import { useCart } from "@/context/CartContext";
import { DeliveryAddress } from "@/types";
import {
  ArrowLeft,
  Heart,
  ShoppingCart,
  Store,
  ShieldCheck,
  User,
  MapPin,
  Settings,
  Save,
  RotateCcw,
} from "lucide-react";

const PROFILE_STORAGE_KEY = "meesho_customer_profile";
const PREFS_STORAGE_KEY = "meesho_customer_prefs";

interface CustomerProfile {
  fullName: string;
  phone: string;
  email: string;
  gender: string;
}

interface CustomerPrefs {
  whatsappUpdates: boolean;
  promotionalEmails: boolean;
}

export default function AccountPage() {
  const router = useRouter();
  const { cartCount, wishlist, selectedAddress, saveAddress, setSelectedAddress } = useCart();

  const [profile, setProfile] = useState<CustomerProfile>(() => {
    if (typeof window === "undefined") {
      return { fullName: "", phone: "", email: "", gender: "" };
    }
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return { fullName: "", phone: "", email: "", gender: "" };
  });

  const [addressForm, setAddressForm] = useState<DeliveryAddress>(
    () =>
      selectedAddress || {
        fullName: "",
        phone: "",
        houseNumber: "",
        roadName: "",
        city: "",
        state: "",
        pincode: "",
        landmark: "",
      }
  );

  const [prefs, setPrefs] = useState<CustomerPrefs>(() => {
    if (typeof window === "undefined") {
      return { whatsappUpdates: false, promotionalEmails: false };
    }
    try {
      const raw = localStorage.getItem(PREFS_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return { whatsappUpdates: false, promotionalEmails: false };
  });

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
      showToast("Profile updated successfully!");
    } catch {}
  };

  const handleClearProfile = () => {
    const empty = { fullName: "", phone: "", email: "", gender: "" };
    setProfile(empty);
    try {
      localStorage.removeItem(PROFILE_STORAGE_KEY);
    } catch {}
    showToast("Profile cleared.");
  };

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressForm.fullName.trim() || addressForm.phone.trim().length < 10) {
      showToast("Please enter valid name and 10-digit phone.");
      return;
    }
    saveAddress(addressForm);
    setSelectedAddress(addressForm);
    showToast("Delivery address saved!");
  };

  const handleClearAddress = () => {
    setAddressForm({
      fullName: "",
      phone: "",
      houseNumber: "",
      roadName: "",
      city: "",
      state: "",
      pincode: "",
      landmark: "",
    });
  };

  const handleSavePrefs = () => {
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
      showToast("Preferences saved!");
    } catch {}
  };

  const avatarLetter = profile.fullName.trim()
    ? profile.fullName.trim().charAt(0).toUpperCase()
    : "Y";

  return (
    <div className="min-h-screen flex flex-col bg-white pb-20 md:pb-8">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#EAEAF2] px-3 sm:px-6 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="p-1 text-[#353543] hover:text-[#9F2089] cursor-pointer"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-sm sm:text-base font-bold text-[#353543] uppercase tracking-wide">
              ACCOUNT
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/wishlist" className="p-1 text-[#ED3843] relative" aria-label="Wishlist">
              <Heart className="w-5 h-5 fill-[#ED3843] text-[#ED3843]" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#570D48] text-white text-[9px] font-bold rounded-full h-3.5 w-3.5 flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="p-1 text-[#9F2089] relative cursor-pointer"
              aria-label="Cart"
            >
              <ShoppingCart className="w-5 h-5 text-[#9F2089]" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#9F2089] text-white text-[9px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-3 sm:px-6 py-3 space-y-4 w-full flex-1">
        {/* Brand + Buyer Protection Row */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#60014A]">
            <Store className="w-4 h-4" />
            <span>Meesho</span>
          </div>
          <span className="inline-flex items-center gap-1 bg-white/80 border border-[#EAD5E4] text-[#60014A] text-[11px] font-bold px-3 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Buyer Protection</span>
          </span>
        </div>

        {/* Profile Card */}
        <section className="bg-white rounded-2xl border border-[#EAEAF2] p-4 sm:p-5 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold text-[#353543]">
            <User className="w-4 h-4 text-[#353543]" />
            <span>Profile</span>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-full bg-[#F3EDF5] border border-[#E5D6EA] flex items-center justify-center text-lg font-bold text-[#60014A] flex-shrink-0">
              {avatarLetter}
            </div>
            <div>
              <p className="text-sm font-bold text-[#353543]">
                {profile.fullName.trim() || "Your Name"}
              </p>
              <p className="text-xs text-[#616173] mt-0.5">
                +91 {profile.phone.trim() || "----------"}
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-3">
            <div>
              <label className="text-xs text-[#353543] font-medium block mb-1">Full Name</label>
              <input
                type="text"
                placeholder="Enter your name"
                value={profile.fullName}
                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F4F6] border border-[#EAEAF2] text-xs text-[#353543] focus:outline-none focus:bg-white focus:border-[#9F2089]"
              />
            </div>

            <div>
              <label className="text-xs text-[#353543] font-medium block mb-1">Phone</label>
              <input
                type="tel"
                maxLength={10}
                placeholder="10-digit mobile"
                value={profile.phone}
                onChange={(e) =>
                  setProfile({ ...profile, phone: e.target.value.replace(/\D/g, "") })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F4F6] border border-[#EAEAF2] text-xs text-[#353543] focus:outline-none focus:bg-white focus:border-[#9F2089]"
              />
            </div>

            <div>
              <label className="text-xs text-[#353543] font-medium block mb-1">
                Email (optional)
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F4F6] border border-[#EAEAF2] text-xs text-[#353543] focus:outline-none focus:bg-white focus:border-[#9F2089]"
              />
            </div>

            <div>
              <label className="text-xs text-[#353543] font-medium block mb-1">
                Gender (optional)
              </label>
              <select
                value={profile.gender}
                onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F4F6] border border-[#EAEAF2] text-xs text-[#353543] focus:outline-none focus:bg-white focus:border-[#9F2089]"
              >
                <option value="">Select</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="submit"
                className="bg-[#9F2089] hover:bg-[#570D48] text-white text-xs font-bold px-4 py-2.5 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Profile</span>
              </button>
              <button
                type="button"
                onClick={handleClearProfile}
                className="bg-[#F3EDF5] hover:bg-[#E8DCEC] text-[#60014A] text-xs font-bold px-4 py-2.5 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>
          </form>
        </section>

        {/* Delivery Address Card */}
        <section className="bg-white rounded-2xl border border-[#EAEAF2] p-4 sm:p-5 shadow-2xs space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#353543]">
            <MapPin className="w-4 h-4 text-[#353543]" />
            <span>Delivery Address</span>
          </div>

          {selectedAddress && (
            <div className="p-3 rounded-xl bg-[#FAFAFC] border border-[#EAEAF2] text-xs text-[#353543] space-y-0.5">
              <p className="font-bold">{selectedAddress.fullName}</p>
              <p className="text-[#616173]">
                {selectedAddress.houseNumber}, {selectedAddress.roadName}
              </p>
              <p className="text-[#616173]">
                {selectedAddress.city}, {selectedAddress.state}, {selectedAddress.pincode}
              </p>
              <p className="font-semibold">Phone: +91 {selectedAddress.phone}</p>
            </div>
          )}

          <form onSubmit={handleSaveAddress} className="space-y-2.5">
            <div>
              <label className="text-xs text-[#353543] font-medium block mb-1">Name</label>
              <input
                type="text"
                placeholder="Full Name"
                value={addressForm.fullName}
                onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F4F6] border border-[#EAEAF2] text-xs text-[#353543] focus:outline-none focus:bg-white focus:border-[#9F2089]"
              />
            </div>

            <div>
              <label className="text-xs text-[#353543] font-medium block mb-1">Phone</label>
              <input
                type="tel"
                maxLength={10}
                placeholder="10-digit mobile"
                value={addressForm.phone}
                onChange={(e) =>
                  setAddressForm({ ...addressForm, phone: e.target.value.replace(/\D/g, "") })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F4F6] border border-[#EAEAF2] text-xs text-[#353543] focus:outline-none focus:bg-white focus:border-[#9F2089]"
              />
            </div>

            <div>
              <label className="text-xs text-[#353543] font-medium block mb-1">
                Flat/House No.
              </label>
              <input
                type="text"
                placeholder="Flat / House / Building"
                value={addressForm.houseNumber}
                onChange={(e) => setAddressForm({ ...addressForm, houseNumber: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F4F6] border border-[#EAEAF2] text-xs text-[#353543] focus:outline-none focus:bg-white focus:border-[#9F2089]"
              />
            </div>

            <div>
              <label className="text-xs text-[#353543] font-medium block mb-1">Area/Street</label>
              <input
                type="text"
                placeholder="Road Name / Area / Colony"
                value={addressForm.roadName}
                onChange={(e) => setAddressForm({ ...addressForm, roadName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F4F6] border border-[#EAEAF2] text-xs text-[#353543] focus:outline-none focus:bg-white focus:border-[#9F2089]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="text-xs text-[#353543] font-medium block mb-1">City</label>
                <input
                  type="text"
                  placeholder="City"
                  value={addressForm.city}
                  onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F4F6] border border-[#EAEAF2] text-xs text-[#353543] focus:outline-none focus:bg-white focus:border-[#9F2089]"
                />
              </div>
              <div>
                <label className="text-xs text-[#353543] font-medium block mb-1">State</label>
                <input
                  type="text"
                  placeholder="State"
                  value={addressForm.state}
                  onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F4F6] border border-[#EAEAF2] text-xs text-[#353543] focus:outline-none focus:bg-white focus:border-[#9F2089]"
                />
              </div>
              <div>
                <label className="text-xs text-[#353543] font-medium block mb-1">PIN Code</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="postal-code"
                  maxLength={6}
                  placeholder="6-digit PIN"
                  value={addressForm.pincode}
                  onChange={(e) =>
                    setAddressForm({ ...addressForm, pincode: e.target.value.replace(/\D/g, "") })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F4F6] border border-[#EAEAF2] text-xs text-[#353543] focus:outline-none focus:bg-white focus:border-[#9F2089]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="submit"
                className="bg-[#9F2089] hover:bg-[#570D48] text-white text-xs font-bold px-4 py-2.5 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Address</span>
              </button>
              <button
                type="button"
                onClick={handleClearAddress}
                className="bg-[#F3EDF5] hover:bg-[#E8DCEC] text-[#60014A] text-xs font-bold px-4 py-2.5 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>
          </form>
        </section>

        {/* Preferences Card */}
        <section className="bg-white rounded-2xl border border-[#EAEAF2] p-4 sm:p-5 shadow-2xs space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#353543]">
            <Settings className="w-4 h-4 text-[#353543]" />
            <span>Preferences</span>
          </div>

          <div className="space-y-2.5">
            <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#EAEAF2] bg-[#FAFAFC] cursor-pointer">
              <div className="text-xs">
                <p className="font-bold text-[#353543]">WhatsApp Updates</p>
                <p className="text-[#616173] text-[11px] mt-0.5">
                  Get order and delivery alerts on WhatsApp.
                </p>
              </div>
              <input
                type="checkbox"
                checked={prefs.whatsappUpdates}
                onChange={(e) => setPrefs({ ...prefs, whatsappUpdates: e.target.checked })}
                className="w-4 h-4 accent-[#9F2089] cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#EAEAF2] bg-[#FAFAFC] cursor-pointer">
              <div className="text-xs">
                <p className="font-bold text-[#353543]">Promotional Emails</p>
                <p className="text-[#616173] text-[11px] mt-0.5">
                  Occasional offers and recommendations.
                </p>
              </div>
              <input
                type="checkbox"
                checked={prefs.promotionalEmails}
                onChange={(e) => setPrefs({ ...prefs, promotionalEmails: e.target.checked })}
                className="w-4 h-4 accent-[#9F2089] cursor-pointer"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={handleSavePrefs}
            className="bg-[#9F2089] hover:bg-[#570D48] text-white text-xs font-bold px-4 py-2.5 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Preferences</span>
          </button>
        </section>
      </main>

      {toastMsg && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 bg-[#353543] text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-lg z-50">
          {toastMsg}
        </div>
      )}

      <CartDrawer isOpen={cartDrawerOpen} onClose={() => setCartDrawerOpen(false)} />
      <BottomNav />
    </div>
  );
}
