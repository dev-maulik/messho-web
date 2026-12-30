"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PaytmUpiModal from "@/components/PaytmUpiModal";
import { UPI_APP_OPTIONS, UpiAppId, buildUpiAppDeepLink } from "@/lib/upi";
import { useCart } from "@/context/CartContext";
import { DeliveryAddress } from "@/types";
import {
  Check,
  Plus,
  ArrowLeft,
  MapPin,
  Edit2,
  Truck,
  ShieldCheck,
  Banknote,
  QrCode,
} from "lucide-react";

declare global {
  interface Window {
    Paytm?: {
      CheckoutJS?: {
        init: (config: Record<string, unknown>) => Promise<void>;
        invoke: () => void;
      };
    };
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const {
    cart,
    cartCount,
    addresses,
    selectedAddress,
    setSelectedAddress,
    saveAddress,
    totalPayable,
    totalDiscount,
    totalMrp,
    activeCoupon,
    couponDiscount,
    deliveryFee,
    storeConfig,
    createOrder,
    recordCompletedOrder,
  } = useCart();

  const isOnlineUpiEnabled =
    storeConfig.checkout.enablePaytm ||
    (!storeConfig.checkout.enableCod &&
      Boolean(storeConfig.checkout.paytmMerchantUpiId?.trim()));
  const isCodEnabled = storeConfig.checkout.enableCod;

  const [activeStep, setActiveStep] = useState<"address" | "payment" | "summary">("address");
  const [selectedPaytmOption, setSelectedPaytmOption] = useState<UpiAppId | "cod">(
    isOnlineUpiEnabled ? "gpay" : "cod"
  );

  const effectivePaymentOption: UpiAppId | "cod" =
    selectedPaytmOption === "cod" && !isCodEnabled
      ? "gpay"
      : selectedPaytmOption !== "cod" && !isOnlineUpiEnabled && isCodEnabled
      ? "cod"
      : selectedPaytmOption;
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [isPaytmModalOpen, setIsPaytmModalOpen] = useState(false);
  const [isInitiating, setIsInitiating] = useState(false);
  const [sandboxOrderId, setSandboxOrderId] = useState<string | undefined>(undefined);

  // New Address form fields
  const [formData, setFormData] = useState<DeliveryAddress>({
    fullName: "",
    phone: "",
    pincode: "",
    houseNumber: "",
    roadName: "",
    city: "",
    state: "",
    landmark: "",
  });

  // Automatically open New Address form when there are no saved addresses
  useEffect(() => {
    if (addresses.length === 0) {
      setShowNewAddressForm(true);
    }
  }, [addresses.length]);

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Header />
        <main className="max-w-md mx-auto px-4 py-16 text-center">
          <p className="text-base font-bold text-gray-800">Your Cart is Empty</p>
          <Link
            href="/"
            className="mt-4 inline-block bg-[#540945] text-white text-xs font-bold px-6 py-2.5 rounded-lg"
          >
            Go Shopping
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const handleSaveNewAddress = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (
      !formData.fullName.trim() ||
      formData.phone.trim().length < 10 ||
      formData.pincode.trim().length < 6 ||
      !formData.houseNumber.trim() ||
      !formData.roadName.trim() ||
      !formData.city.trim() ||
      !formData.state.trim()
    ) {
      alert("Please fill in all mandatory delivery address fields (10-digit phone & 6-digit pincode).");
      return;
    }
    saveAddress(formData);
    setShowNewAddressForm(false);
    setActiveStep("payment");
  };

  const handleProceedToPayment = () => {
    if (!selectedAddress) {
      alert("Please select or save a delivery address");
      return;
    }
    setActiveStep("payment");
  };

  const handleProceedToSummary = () => {
    setActiveStep("summary");
  };

  const launchOfficialPaytmCheckout = (
    host: string,
    mid: string,
    orderId: string,
    txnToken: string,
    amount: number
  ) => {
    const scriptId = "paytm-checkoutjs";
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    const script = document.createElement("script");
    script.id = scriptId;
    script.src = `${host}/merchantpgpui/checkoutjs/merchants/${mid}.js`;
    script.crossOrigin = "anonymous";
    script.onload = () => {
      if (window.Paytm?.CheckoutJS) {
        const config = {
          root: "",
          flow: "DEFAULT",
          data: {
            orderId,
            token: txnToken,
            tokenType: "TXN_TOKEN",
            amount: amount.toFixed(2),
          },
          handler: {
            notifyMerchant: (eventName: string, data: unknown) => {
              console.log("Paytm event:", eventName, data);
            },
          },
        };
        window.Paytm.CheckoutJS.init(config)
          .then(() => {
            window.Paytm?.CheckoutJS?.invoke();
          })
          .catch((err: unknown) => {
            console.error("Paytm CheckoutJS init error:", err);
            alert("Unable to open Paytm Checkout. Check your Paytm MID/Key configuration.");
          });
      }
    };
    document.body.appendChild(script);
  };

  const handlePayNow = async () => {
    if (!selectedAddress) {
      setActiveStep("address");
      return;
    }

    if (effectivePaymentOption === "cod") {
      if (!isCodEnabled) {
        alert("Cash on Delivery is currently disabled.");
        return;
      }
      setIsInitiating(true);
      try {
        const order = await createOrder("cod");
        router.push(`/order-success?id=${order.id}`);
      } finally {
        setIsInitiating(false);
      }
      return;
    }

    setIsInitiating(true);
    try {
      const res = await fetch("/api/paytm/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart,
          address: selectedAddress,
          couponCode: activeCoupon,
        }),
      });
      const data = await res.json();

      if (!data?.success) {
        alert(data?.error || "Failed to initiate Paytm payment");
        setIsInitiating(false);
        return;
      }

      // Save this order ID on the customer's device so My Orders shows only their own orders
      if (data.orderId) {
        try {
          const raw = localStorage.getItem("meesho_my_order_ids");
          const ids: string[] = raw ? JSON.parse(raw) : [];
          if (!ids.includes(data.orderId)) {
            localStorage.setItem("meesho_my_order_ids", JSON.stringify([data.orderId, ...ids]));
          }
        } catch {}
      }

      if (data.sandboxMode || Boolean(storeConfig.checkout.paytmMerchantUpiId?.trim())) {
        const resolvedOrderId = data.orderId || "MSH-" + Date.now();
        const resolvedAmount = Number(data.amount ?? totalPayable);
        setSandboxOrderId(resolvedOrderId);
        setIsPaytmModalOpen(true);

        // Immediately launch the chosen UPI app on mobile/WebView (GPay, PhonePe, Paytm)
        if (effectivePaymentOption !== "all_upi") {
          const deepLink = buildUpiAppDeepLink(effectivePaymentOption, {
            upiId: storeConfig.checkout.paytmMerchantUpiId || "meesho@paytm",
            merchantName: storeConfig.checkout.paytmMerchantName || "Meesho Store",
            orderId: resolvedOrderId,
            amount: resolvedAmount,
          });
          setTimeout(() => {
            window.location.href = deepLink;
          }, 80);
        }
      } else {
        launchOfficialPaytmCheckout(
          data.host,
          data.mid,
          data.orderId,
          data.txnToken,
          data.amount
        );
      }
    } catch {
      setIsPaytmModalOpen(true);
    } finally {
      setIsInitiating(false);
    }
  };

  const handlePaytmUpiConfirm = async ({ txnId }: { app: UpiAppId; txnId: string }) => {
    setIsPaytmModalOpen(false);
    if (sandboxOrderId && selectedAddress) {
      try {
        await fetch("/api/paytm/callback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ORDERID: sandboxOrderId,
            TXNID: txnId,
            STATUS: "TXN_SUCCESS",
          }),
        });
      } catch {}

      const today = new Date();
      const deliveryDateObj = new Date();
      deliveryDateObj.setDate(
        today.getDate() + Math.max(1, storeConfig.checkout.defaultDeliveryDays || 3)
      );
      recordCompletedOrder({
        id: sandboxOrderId,
        items: [...cart],
        address: selectedAddress,
        paymentMethod: "paytm",
        paymentStatus: "PAID",
        paytmTransactionId: txnId,
        totalAmount: totalPayable,
        discountAmount: totalDiscount + couponDiscount,
        deliveryFee,
        orderDate: today.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
        estimatedDeliveryDate: deliveryDateObj.toLocaleDateString("en-IN", {
          weekday: "short",
          day: "numeric",
          month: "short",
        }),
        status: "Ordered",
      });
      router.push(`/order-success?id=${sandboxOrderId}`);
      return;
    }

    const order = await createOrder("paytm", txnId);
    router.push(`/order-success?id=${order.id}`);
  };

  const isPaymentDone = activeStep === "summary";
  const isAddressDone = activeStep === "payment" || activeStep === "summary";

  const selectedUpiAppObj = UPI_APP_OPTIONS.find((a) => a.id === effectivePaymentOption);
  const paytmMethodLabel =
    effectivePaymentOption === "cod"
      ? "Cash on Delivery (COD)"
      : selectedUpiAppObj
      ? `${selectedUpiAppObj.name} (Paytm Merchant UPI)`
      : "Paytm Merchant UPI";

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F7] pb-24">
      {/* App-style Top Bar with 4-Step Progress */}
      <div className="sticky top-0 z-40 bg-white border-b border-gray-200 px-3 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <button
            onClick={() => {
              if (activeStep === "summary") {
                setActiveStep("payment");
              } else if (activeStep === "payment") {
                setActiveStep("address");
              } else {
                router.back();
              }
            }}
            className="p-1 text-gray-700 hover:text-[#540945] cursor-pointer"
            aria-label="Go back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-sm sm:text-base font-bold text-gray-900 uppercase">
            {activeStep === "address"
              ? "DELIVERY ADDRESS"
              : activeStep === "payment"
              ? "PAYMENT METHOD"
              : "ORDER SUMMARY"}
          </h1>
        </div>

        {/* Real Meesho App 4-Step Stepper: 1. Cart -> 2. Address -> 3. Payment -> 4. Summary */}
        <div className="max-w-xl mx-auto mt-3 flex items-center justify-between text-[11px] font-semibold px-2">
          {/* Step 1: Cart */}
          <button
            type="button"
            onClick={() => router.back()}
            className="flex flex-col items-center gap-1 cursor-pointer"
          >
            <span className="w-5 h-5 rounded-full bg-[#540945] text-white text-[10px] font-bold flex items-center justify-center">
              <Check className="w-3 h-3" />
            </span>
            <span className="text-[#540945] font-bold">Cart</span>
          </button>

          <div className="flex-1 h-[2px] bg-[#540945] mx-2 -mt-4" />

          {/* Step 2: Address */}
          <button
            type="button"
            onClick={() => setActiveStep("address")}
            className="flex flex-col items-center gap-1 cursor-pointer"
          >
            <span className="w-5 h-5 rounded-full bg-[#540945] text-white text-[10px] font-bold flex items-center justify-center">
              {isAddressDone ? <Check className="w-3 h-3" /> : "2"}
            </span>
            <span className="text-[#540945] font-bold">Address</span>
          </button>

          <div
            className={`flex-1 h-[2px] mx-2 -mt-4 ${
              isAddressDone ? "bg-[#540945]" : "bg-gray-200"
            }`}
          />

          {/* Step 3: Payment */}
          <button
            type="button"
            disabled={!isAddressDone}
            onClick={() => isAddressDone && setActiveStep("payment")}
            className="flex flex-col items-center gap-1 cursor-pointer disabled:cursor-default"
          >
            <span
              className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center ${
                isAddressDone
                  ? "bg-[#540945] text-white"
                  : "border border-gray-300 bg-white text-gray-400"
              }`}
            >
              {isPaymentDone ? <Check className="w-3 h-3" /> : "3"}
            </span>
            <span className={isAddressDone ? "text-[#540945] font-bold" : "text-gray-400"}>
              Payment
            </span>
          </button>

          <div
            className={`flex-1 h-[2px] mx-2 -mt-4 ${
              isPaymentDone ? "bg-[#540945]" : "bg-gray-200"
            }`}
          />

          {/* Step 4: Summary */}
          <div className="flex flex-col items-center gap-1">
            <span
              className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center ${
                isPaymentDone
                  ? "bg-[#540945] text-white"
                  : "border border-gray-300 bg-white text-gray-400"
              }`}
            >
              4
            </span>
            <span className={isPaymentDone ? "text-[#540945] font-bold" : "text-gray-400"}>
              Summary
            </span>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 flex-1 w-full">
        {/* ==================== STEP 2: DELIVERY ADDRESS ==================== */}
        {activeStep === "address" && (
          <div className="max-w-2xl mx-auto space-y-3">
            {!showNewAddressForm && addresses.length > 0 && (
              <>
                <button
                  onClick={() => setShowNewAddressForm(true)}
                  className="w-full bg-white py-3.5 px-4 rounded-xl border border-gray-200 text-xs font-bold text-[#540945] flex items-center gap-2 shadow-2xs cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>ADD NEW ADDRESS</span>
                </button>

                {addresses.map((addr, idx) => {
                  const isSelected =
                    selectedAddress?.fullName === addr.fullName &&
                    selectedAddress?.houseNumber === addr.houseNumber;
                  return (
                    <div
                      key={idx}
                      onClick={() => setSelectedAddress(addr)}
                      className={`bg-white p-4 rounded-xl border-2 transition cursor-pointer flex items-start gap-3 shadow-2xs ${
                        isSelected ? "border-[#540945] bg-[#FDF4FA]/40" : "border-gray-200"
                      }`}
                    >
                      <input
                        type="radio"
                        name="delivery_address"
                        checked={isSelected}
                        onChange={() => setSelectedAddress(addr)}
                        className="mt-1 accent-[#540945]"
                      />
                      <div className="text-xs flex-1">
                        <p className="font-bold text-gray-900 text-sm">{addr.fullName}</p>
                        <p className="text-gray-600 mt-1 leading-relaxed">
                          {addr.houseNumber}, {addr.roadName}, {addr.city}, {addr.state} -{" "}
                          {addr.pincode}
                        </p>
                        {addr.landmark && (
                          <p className="text-gray-400 text-[11px] mt-0.5">
                            Landmark: {addr.landmark}
                          </p>
                        )}
                        <p className="text-gray-800 font-semibold mt-1.5">+91 {addr.phone}</p>
                      </div>
                    </div>
                  );
                })}
              </>
            )}

            {/* Add / New Delivery Address Form */}
            {showNewAddressForm && (
              <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 shadow-2xs">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#540945]" />
                    <h2 className="text-sm font-bold text-gray-900">Add Delivery Address</h2>
                  </div>
                  {addresses.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowNewAddressForm(false)}
                      className="text-xs font-semibold text-gray-500 hover:text-gray-800 cursor-pointer"
                    >
                      Saved Addresses
                    </button>
                  )}
                </div>

                <form id="address-form" onSubmit={handleSaveNewAddress} className="space-y-3">
                  <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                    Contact Details
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Full Name *"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
                    />
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      placeholder="10-Digit Phone Number *"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          phone: e.target.value.replace(/\D/g, ""),
                        })
                      }
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
                    />
                  </div>

                  <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider pt-2">
                    Address
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="House No. / Building Name *"
                      value={formData.houseNumber}
                      onChange={(e) => setFormData({ ...formData, houseNumber: e.target.value })}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Road Name / Area / Colony *"
                      value={formData.roadName}
                      onChange={(e) => setFormData({ ...formData, roadName: e.target.value })}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
                    />
                    <input
                      type="text"
                      required
                      maxLength={6}
                      placeholder="6-Digit Pincode *"
                      value={formData.pincode}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          pincode: e.target.value.replace(/\D/g, ""),
                        })
                      }
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="City *"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="State *"
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
                    />
                    <input
                      type="text"
                      placeholder="Nearby Famous Place / Landmark (Optional)"
                      value={formData.landmark}
                      onChange={(e) => setFormData({ ...formData, landmark: e.target.value })}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
                    />
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* ==================== STEP 3: PAYMENT METHOD ONLY ==================== */}
        {activeStep === "payment" && (
          <div className="max-w-2xl mx-auto space-y-3">
            {/* Paytm Merchant UPI Options (Google Pay, PhonePe, Paytm, All UPI) */}
            {isOnlineUpiEnabled && (
              <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-2xs">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-black text-[#002E6E] text-base">
                      pay<span className="text-[#00B9F5]">tm</span>
                    </span>
                    <div>
                      <span className="text-xs font-bold text-gray-800 block">
                        Pay via Paytm Merchant UPI
                      </span>
                      <span className="text-[10px] text-gray-500 font-mono">
                        {storeConfig.checkout.paytmMerchantUpiId || "meesho@paytm"}
                      </span>
                    </div>
                  </div>
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                </div>

                <div className="space-y-2.5">
                  {UPI_APP_OPTIONS.map((opt) => {
                    const isSelected = effectivePaymentOption === opt.id;
                    return (
                      <div
                        key={opt.id}
                        onClick={() => setSelectedPaytmOption(opt.id)}
                        className={`p-3.5 rounded-xl border-2 transition cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? "border-[#540945] bg-[#FDF4FA]/40"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="paytm_option"
                            checked={isSelected}
                            onChange={() => setSelectedPaytmOption(opt.id)}
                            className="accent-[#540945]"
                          />
                          <div>
                            <p className="text-xs font-bold text-gray-900">{opt.name}</p>
                            <p className="text-[11px] text-gray-500 mt-0.5">{opt.subtitle}</p>
                          </div>
                        </div>
                        <span
                          style={{
                            color: opt.accentColor,
                            borderColor: `${opt.accentColor}33`,
                            backgroundColor: `${opt.accentColor}0D`,
                          }}
                          className="text-[10px] font-black px-2.5 py-1 rounded-lg border flex-shrink-0 inline-flex items-center gap-1"
                        >
                          {opt.id === "all_upi" && <QrCode className="w-3 h-3" />}
                          {opt.badgeText}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {isCodEnabled && (
              <div
                onClick={() => setSelectedPaytmOption("cod")}
                className={`bg-white p-4 rounded-xl border-2 transition cursor-pointer flex items-center justify-between shadow-2xs ${
                  effectivePaymentOption === "cod"
                    ? "border-[#540945] bg-[#FDF4FA]/40"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="paytm_option"
                    checked={effectivePaymentOption === "cod"}
                    onChange={() => setSelectedPaytmOption("cod")}
                    className="accent-[#540945]"
                  />
                  <div>
                    <p className="text-xs font-bold text-gray-900">
                      Cash on Delivery (COD)
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Pay in cash or UPI when your order arrives
                    </p>
                  </div>
                </div>
                <Banknote className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              </div>
            )}

            {/* Price Details Card */}
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
              <h3 className="text-sm font-bold text-gray-900 pb-2.5 border-b border-gray-100">
                Price Details ({cartCount} {cartCount === 1 ? "Item" : "Items"})
              </h3>
              <div className="space-y-2 py-3 text-xs border-b border-gray-100">
                <div className="flex justify-between text-gray-600">
                  <span>Total Product Price</span>
                  <span>+ ₹{totalMrp}</span>
                </div>
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Total Discounts</span>
                  <span>- ₹{totalDiscount}</span>
                </div>
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>Coupon Discount</span>
                    <span>- ₹{couponDiscount}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Fee</span>
                  <span className={deliveryFee === 0 ? "text-emerald-600 font-semibold" : ""}>
                    {deliveryFee === 0 ? "FREE" : `+ ₹${deliveryFee}`}
                  </span>
                </div>
              </div>
              <div className="pt-3 flex justify-between items-baseline font-bold text-gray-900">
                <span className="text-sm">Order Total</span>
                <span className="text-base text-[#540945]">₹{totalPayable}</span>
              </div>
            </div>
          </div>
        )}

        {/* ==================== STEP 4: ORDER SUMMARY ==================== */}
        {activeStep === "summary" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 max-w-5xl mx-auto">
            <div className="lg:col-span-7 space-y-3">
              {/* Estimated Delivery & Items */}
              <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-2xs">
                <div className="flex items-center gap-2 pb-2.5 mb-3 border-b border-gray-100 text-xs font-bold text-gray-800">
                  <Truck className="w-4 h-4 text-[#540945]" />
                  <span>
                    Estimated Delivery in {storeConfig.checkout.defaultDeliveryDays || 3} Days{" "}
                    {deliveryFee === 0 ? "(Free Delivery)" : `(₹${deliveryFee} Delivery)`}
                  </span>
                </div>
                <div className="space-y-3">
                  {cart.map((item) => (
                    <div
                      key={`${item.product.id}-${item.selectedSize}`}
                      className="flex items-center gap-3 text-xs pb-2.5 border-b border-gray-100 last:border-b-0 last:pb-0"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.product.images[0]}
                        alt=""
                        className="w-14 h-16 rounded-lg object-cover border border-gray-200 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 truncate">{item.product.name}</p>
                        <p className="text-gray-500 text-[11px] mt-0.5">
                          Size: {item.selectedSize} • Qty: {item.quantity}
                        </p>
                        <div className="mt-1 flex items-baseline gap-2">
                          <span className="font-bold text-gray-900">
                            ₹{item.product.price * item.quantity}
                          </span>
                          <span className="text-[11px] text-gray-400 line-through">
                            ₹{item.product.mrp * item.quantity}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Confirmed Delivery Address */}
              {selectedAddress && (
                <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-2xs flex items-start justify-between gap-3">
                  <div className="text-xs">
                    <span className="text-[10px] font-bold uppercase text-gray-400 block mb-1">
                      Delivery Address
                    </span>
                    <p className="font-bold text-gray-900">{selectedAddress.fullName}</p>
                    <p className="text-gray-600 mt-0.5">
                      {selectedAddress.houseNumber}, {selectedAddress.roadName},{" "}
                      {selectedAddress.city}, {selectedAddress.state} - {selectedAddress.pincode}
                    </p>
                    <p className="text-gray-800 font-semibold mt-1">+91 {selectedAddress.phone}</p>
                  </div>
                  <button
                    onClick={() => setActiveStep("address")}
                    className="text-xs text-[#540945] font-bold flex items-center gap-1 flex-shrink-0 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    Change
                  </button>
                </div>
              )}

              {/* Selected Payment Mode */}
              <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-2xs flex items-center justify-between gap-3">
                <div className="text-xs">
                  <span className="text-[10px] font-bold uppercase text-gray-400 block mb-1">
                    Payment Mode
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-black text-[#002E6E] text-sm">
                      pay<span className="text-[#00B9F5]">tm</span>
                    </span>
                    <span className="font-bold text-gray-900">{paytmMethodLabel}</span>
                  </div>
                </div>
                <button
                  onClick={() => setActiveStep("payment")}
                  className="text-xs text-[#540945] font-bold flex items-center gap-1 flex-shrink-0 cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  Change
                </button>
              </div>
            </div>

            {/* Final Price Details */}
            <div className="lg:col-span-5">
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
                <h3 className="text-sm font-bold text-gray-900 pb-2.5 border-b border-gray-100">
                  Price Details ({cartCount} {cartCount === 1 ? "Item" : "Items"})
                </h3>
                <div className="space-y-2 py-3 text-xs border-b border-gray-100">
                  <div className="flex justify-between text-gray-600">
                    <span>Total Product Price</span>
                    <span>+ ₹{totalMrp}</span>
                  </div>
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>Total Discounts</span>
                    <span>- ₹{totalDiscount}</span>
                  </div>
                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-medium">
                      <span>Coupon Discount</span>
                      <span>- ₹{couponDiscount}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-gray-600">
                    <span>Delivery Fee</span>
                    <span className={deliveryFee === 0 ? "text-emerald-600 font-semibold" : ""}>
                      {deliveryFee === 0 ? "FREE" : `+ ₹${deliveryFee}`}
                    </span>
                  </div>
                </div>
                <div className="pt-3 flex justify-between items-baseline font-bold text-gray-900">
                  <span className="text-sm">Order Total</span>
                  <span className="text-base text-[#540945]">₹{totalPayable}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Meesho App Sticky Bottom CTA Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 z-40 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          {activeStep === "address" ? (
            showNewAddressForm ? (
              <button
                type="button"
                onClick={() => handleSaveNewAddress()}
                className="w-full bg-[#540945] hover:bg-[#3D0632] text-white font-bold py-3 rounded-lg text-sm transition shadow-sm cursor-pointer"
              >
                Save Address and Continue
              </button>
            ) : (
              <>
                <div>
                  <span className="text-base font-extrabold text-gray-900 block leading-tight">
                    ₹{totalPayable}
                  </span>
                  <span className="text-[10px] text-gray-500">Order Total</span>
                </div>
                <button
                  type="button"
                  onClick={handleProceedToPayment}
                  className="bg-[#540945] hover:bg-[#3D0632] text-white font-bold px-6 py-3 rounded-lg text-sm transition shadow-sm cursor-pointer"
                >
                  Deliver to this Address
                </button>
              </>
            )
          ) : activeStep === "payment" ? (
            <>
              <div>
                <span className="text-base sm:text-lg font-extrabold text-gray-900 block leading-tight">
                  ₹{totalPayable}
                </span>
                <span className="text-[10px] font-bold text-[#002E6E] uppercase">
                  {effectivePaymentOption === "cod"
                    ? "COD Selected"
                    : `${selectedUpiAppObj?.name || "UPI"} Selected`}
                </span>
              </div>
              <button
                type="button"
                onClick={handleProceedToSummary}
                className="bg-[#540945] hover:bg-[#3D0632] text-white font-bold px-8 py-3 rounded-lg text-sm transition shadow-sm cursor-pointer"
              >
                Continue
              </button>
            </>
          ) : (
            <>
              <div>
                <span className="text-base sm:text-lg font-extrabold text-gray-900 block leading-tight">
                  ₹{totalPayable}
                </span>
                <span className="text-[10px] font-bold text-[#002E6E] uppercase">
                  {effectivePaymentOption === "cod"
                    ? "Cash on Delivery"
                    : `${selectedUpiAppObj?.name || "Paytm UPI"}`}
                </span>
              </div>
              <button
                type="button"
                onClick={handlePayNow}
                disabled={isInitiating}
                className="bg-[#540945] hover:bg-[#3D0632] text-white font-bold px-8 py-3 rounded-lg text-sm transition shadow-sm cursor-pointer disabled:opacity-70"
              >
                {isInitiating
                  ? effectivePaymentOption === "cod"
                    ? "Placing Order..."
                    : "Opening UPI App..."
                  : effectivePaymentOption === "cod"
                  ? "Place Order"
                  : "Pay Now"}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Paytm Merchant UPI Payment Modal (Google Pay, PhonePe, Paytm, All UPI + QR) */}
      <PaytmUpiModal
        key={`${effectivePaymentOption === "cod" ? "all_upi" : effectivePaymentOption}-${sandboxOrderId || "init"}`}
        isOpen={isPaytmModalOpen}
        amount={totalPayable}
        orderId={sandboxOrderId || "MSH-PENDING"}
        merchantUpiId={storeConfig.checkout.paytmMerchantUpiId}
        merchantName={storeConfig.checkout.paytmMerchantName}
        initialApp={effectivePaymentOption === "cod" ? "all_upi" : effectivePaymentOption}
        requireUtr={storeConfig.checkout.requireUtrOnUpi}
        onClose={() => setIsPaytmModalOpen(false)}
        onRetryPayment={handlePayNow}
        onConfirmPayment={handlePaytmUpiConfirm}
      />

      <Footer />
    </div>
  );
}
