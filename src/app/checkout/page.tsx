"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import PaytmModal from "@/components/PaytmModal";
import { useCart } from "@/context/CartContext";
import { DeliveryAddress } from "@/types";
import {
  MapPin,
  CheckCircle,
  Plus,
  ShieldCheck,
  Banknote,
  Smartphone,
  ChevronRight,
  Edit2,
} from "lucide-react";

export default function CheckoutPage() {
  const router = useRouter();
  const {
    cart,
    addresses,
    selectedAddress,
    setSelectedAddress,
    saveAddress,
    totalPayable,
    totalDiscount,
    totalMrp,
    couponDiscount,
    createOrder,
  } = useCart();

  const [activeStep, setActiveStep] = useState<"address" | "payment">("address");
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"paytm" | "cod">("paytm");
  const [isPaytmModalOpen, setIsPaytmModalOpen] = useState(false);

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

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-white pb-16 md:pb-0">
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
        <BottomNav />
      </div>
    );
  }

  const handleSaveNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.phone || !formData.pincode || !formData.houseNumber) {
      alert("Please fill in all mandatory address fields");
      return;
    }
    saveAddress(formData);
    setShowNewAddressForm(false);
    setActiveStep("payment");
  };

  const handleProceedToPayment = () => {
    if (!selectedAddress) {
      alert("Please select or add a delivery address");
      return;
    }
    setActiveStep("payment");
  };

  const handlePlaceOrder = () => {
    if (paymentMethod === "paytm") {
      setIsPaytmModalOpen(true);
    } else {
      // Cash on Delivery
      const order = createOrder("cod");
      router.push(`/order-success?id=${order.id}`);
    }
  };

  const handlePaytmSuccess = (txnId: string) => {
    setIsPaytmModalOpen(false);
    const order = createOrder("paytm", txnId);
    router.push(`/order-success?id=${order.id}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white pb-16 md:pb-0">
      <Header />

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 flex-1 w-full">
        {/* Progress tracker */}
        <div className="max-w-md mx-auto mb-6 flex items-center justify-between text-xs font-semibold">
          <Link href="/cart" className="text-emerald-700 flex items-center gap-1">
            <CheckCircle className="w-4 h-4" /> 1. Cart
          </Link>
          <span
            className={`${
              activeStep === "address"
                ? "text-[#540945] border-b-2 border-[#540945] pb-0.5"
                : "text-emerald-700"
            } flex items-center gap-1`}
          >
            {activeStep === "payment" && <CheckCircle className="w-4 h-4" />}
            2. Delivery Address
          </span>
          <span
            className={`${
              activeStep === "payment"
                ? "text-[#540945] border-b-2 border-[#540945] pb-0.5"
                : "text-gray-400"
            }`}
          >
            3. Payment
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Multi-step checkout form */}
          <div className="lg:col-span-8 space-y-4 sm:space-y-6">
            {/* Step 1: Delivery Address */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 shadow-xs">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-amber-100 text-[#540945] font-bold text-xs flex items-center justify-center">
                    1
                  </div>
                  <h2 className="text-sm font-bold text-gray-900">Delivery Address Details</h2>
                </div>
                {activeStep === "payment" && (
                  <button
                    onClick={() => setActiveStep("address")}
                    className="text-xs text-[#540945] font-semibold flex items-center gap-1 hover:underline cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    Change Address
                  </button>
                )}
              </div>

              {activeStep === "address" ? (
                <div className="mt-3">
                  {/* Saved addresses selector */}
                  {!showNewAddressForm && (
                    <div className="space-y-3">
                      {addresses.map((addr, idx) => (
                        <div
                          key={idx}
                          onClick={() => setSelectedAddress(addr)}
                          className={`p-3.5 sm:p-4 rounded-xl border-2 transition cursor-pointer flex items-start gap-3 ${
                            selectedAddress?.fullName === addr.fullName &&
                            selectedAddress?.houseNumber === addr.houseNumber
                              ? "border-[#540945] bg-amber-50/30"
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                        >
                          <input
                            type="radio"
                            name="delivery_address"
                            checked={
                              selectedAddress?.fullName === addr.fullName &&
                              selectedAddress?.houseNumber === addr.houseNumber
                            }
                            onChange={() => setSelectedAddress(addr)}
                            className="mt-1 accent-[#540945]"
                          />
                          <div className="text-xs flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-gray-900">{addr.fullName}</span>
                              <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-[10px]">
                                Home
                              </span>
                            </div>
                            <p className="text-gray-600 mt-1">
                              {addr.houseNumber}, {addr.roadName}
                            </p>
                            <p className="text-gray-600">
                              {addr.city}, {addr.state} - {addr.pincode}
                            </p>
                            {addr.landmark && (
                              <p className="text-gray-400 text-[11px] mt-0.5">
                                Landmark: {addr.landmark}
                              </p>
                            )}
                            <p className="text-gray-900 font-semibold mt-1">
                              Mobile: +91 {addr.phone}
                            </p>
                          </div>
                        </div>
                      ))}

                      {/* Add new address button */}
                      <button
                        onClick={() => setShowNewAddressForm(true)}
                        className="w-full py-3 border-2 border-dashed border-gray-300 hover:border-[#540945] rounded-xl text-xs font-semibold text-gray-600 hover:text-[#540945] flex items-center justify-center gap-2 transition cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>+ Add New Address</span>
                      </button>

                      <button
                        onClick={handleProceedToPayment}
                        className="mt-4 w-full bg-[#540945] hover:bg-[#3D0632] text-white font-bold py-3 rounded-xl text-sm transition shadow-md cursor-pointer"
                      >
                        Deliver to this Address
                      </button>
                    </div>
                  )}

                  {/* New Address Form */}
                  {showNewAddressForm && (
                    <form onSubmit={handleSaveNewAddress} className="space-y-3 pt-2">
                      <p className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                        Contact Details
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                            Name *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Recipient full name"
                            value={formData.fullName}
                            onChange={(e) =>
                              setFormData({ ...formData, fullName: e.target.value })
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                            Phone Number *
                          </label>
                          <input
                            type="tel"
                            required
                            maxLength={10}
                            placeholder="10-digit mobile number"
                            value={formData.phone}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                phone: e.target.value.replace(/\D/g, ""),
                              })
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
                          />
                        </div>
                      </div>

                      <p className="text-xs font-bold text-gray-800 uppercase tracking-wider pt-2">
                        Address Details
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                            House No. / Building Name *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Flat, House no, Building"
                            value={formData.houseNumber}
                            onChange={(e) =>
                              setFormData({ ...formData, houseNumber: e.target.value })
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                            Road Name / Area / Colony *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Street, Sector, Area"
                            value={formData.roadName}
                            onChange={(e) =>
                              setFormData({ ...formData, roadName: e.target.value })
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                            Pincode *
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={6}
                            placeholder="6-digit PIN code"
                            value={formData.pincode}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                pincode: e.target.value.replace(/\D/g, ""),
                              })
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                            City *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="City / District"
                            value={formData.city}
                            onChange={(e) =>
                              setFormData({ ...formData, city: e.target.value })
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                            State *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="State"
                            value={formData.state}
                            onChange={(e) =>
                              setFormData({ ...formData, state: e.target.value })
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                            Nearby Landmark (Optional)
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Near Apollo Pharmacy"
                            value={formData.landmark}
                            onChange={(e) =>
                              setFormData({ ...formData, landmark: e.target.value })
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
                          />
                        </div>
                      </div>

                      <div className="flex gap-3 pt-3">
                        <button
                          type="submit"
                          className="flex-1 bg-[#540945] hover:bg-[#3D0632] text-white text-xs font-bold py-2.5 rounded-lg transition"
                        >
                          Save Address and Deliver Here
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowNewAddressForm(false)}
                          className="px-4 py-2.5 border border-gray-300 text-xs text-gray-600 rounded-lg hover:bg-gray-50 transition"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              ) : (
                /* Collapsed address card preview */
                <div className="mt-3 text-xs text-gray-700 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-gray-900">{selectedAddress?.fullName}</span>
                    <span className="text-gray-500 ml-2">
                      ({selectedAddress?.phone})
                    </span>
                    <p className="text-gray-500 mt-0.5">
                      {selectedAddress?.houseNumber}, {selectedAddress?.roadName},{" "}
                      {selectedAddress?.city} - {selectedAddress?.pincode}
                    </p>
                  </div>
                  <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded text-[11px]">
                    Confirmed
                  </span>
                </div>
              )}
            </div>

            {/* Step 2: Payment Method */}
            <div
              className={`bg-white rounded-xl border border-gray-200 p-4 sm:p-5 shadow-xs transition ${
                activeStep === "address" ? "opacity-60 pointer-events-none" : ""
              }`}
            >
              <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
                <div className="w-7 h-7 rounded-full bg-amber-100 text-[#540945] font-bold text-xs flex items-center justify-center">
                  2
                </div>
                <h2 className="text-sm font-bold text-gray-900">Select Payment Method</h2>
              </div>

              <div className="mt-4 space-y-3">
                {/* Paytm Option */}
                <div
                  onClick={() => setPaymentMethod("paytm")}
                  className={`p-3.5 sm:p-4 rounded-xl border-2 transition cursor-pointer flex items-center justify-between ${
                    paymentMethod === "paytm"
                      ? "border-[#002E6E] bg-blue-50/40"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment_option"
                      checked={paymentMethod === "paytm"}
                      onChange={() => setPaymentMethod("paytm")}
                      className="accent-[#002E6E]"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-[#002E6E] text-sm">
                          pay<span className="text-[#00B9F5]">tm</span>
                        </span>
                        <span className="text-xs font-bold text-gray-900">
                          Paytm Payment Gateway
                        </span>
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-1.5 py-0.5 rounded">
                          FASTEST
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Paytm UPI, QR Code, Paytm Wallet, Net Banking & Cards.
                      </p>
                    </div>
                  </div>
                  <Smartphone className="w-5 h-5 text-[#002E6E] hidden sm:block" />
                </div>

                {/* Cash on Delivery (COD) Option */}
                <div
                  onClick={() => setPaymentMethod("cod")}
                  className={`p-3.5 sm:p-4 rounded-xl border-2 transition cursor-pointer flex items-center justify-between ${
                    paymentMethod === "cod"
                      ? "border-[#540945] bg-amber-50/30"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment_option"
                      checked={paymentMethod === "cod"}
                      onChange={() => setPaymentMethod("cod")}
                      className="accent-[#540945]"
                    />
                    <div>
                      <span className="text-xs font-bold text-gray-900 block">
                        Cash on Delivery (COD)
                      </span>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Pay cash or UPI at your doorstep when your order arrives.
                      </p>
                    </div>
                  </div>
                  <Banknote className="w-5 h-5 text-gray-600 hidden sm:block" />
                </div>
              </div>

              {/* Place Order CTA */}
              {activeStep === "payment" && (
                <div className="mt-5 pt-3 border-t border-gray-100">
                  <button
                    onClick={handlePlaceOrder}
                    className={`w-full text-white font-bold py-3 rounded-xl text-sm transition shadow-md flex items-center justify-center gap-2 cursor-pointer ${
                      paymentMethod === "paytm"
                        ? "bg-[#002E6E] hover:bg-[#001D47]"
                        : "bg-[#540945] hover:bg-[#3D0632]"
                    }`}
                  >
                    <span>
                      {paymentMethod === "paytm"
                        ? `Proceed to Pay ₹${totalPayable} with Paytm`
                        : `Place Order (Cash on Delivery ₹${totalPayable})`}
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <p className="text-[11px] text-gray-400 text-center mt-2 flex items-center justify-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>100% Safe Payments. Verified by Paytm Security.</span>
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Order Summary Box */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-xs">
              <h3 className="text-sm font-bold text-gray-900 pb-3 border-b border-gray-100">
                Order Summary ({cart.length} items)
              </h3>

              {/* Items mini-list */}
              <div className="py-3 space-y-3 max-h-48 overflow-y-auto border-b border-gray-100">
                {cart.map((item) => (
                  <div
                    key={`${item.product.id}-${item.selectedSize}`}
                    className="flex items-center gap-3 text-xs"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.product.images[0]}
                      alt=""
                      className="w-10 h-12 rounded object-cover border border-gray-200 flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-800 truncate">{item.product.name}</p>
                      <p className="text-gray-400 text-[11px]">
                        Qty: {item.quantity} | Size: {item.selectedSize}
                      </p>
                    </div>
                    <span className="font-bold text-gray-900">
                      ₹{item.product.price * item.quantity}
                    </span>
                  </div>
                ))}
              </div>

              {/* Price Details Breakdown */}
              <div className="space-y-2 py-3 text-xs border-b border-gray-100">
                <div className="flex justify-between text-gray-600">
                  <span>Total MRP</span>
                  <span>₹{totalMrp}</span>
                </div>
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Product Discount</span>
                  <span>-₹{totalDiscount}</span>
                </div>
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>Coupon Discount</span>
                    <span>-₹{couponDiscount}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Charges</span>
                  <span className="text-emerald-600 font-bold uppercase">FREE</span>
                </div>
              </div>

              <div className="pt-3 flex justify-between items-baseline font-bold text-gray-900">
                <span className="text-sm">Total Payable</span>
                <span className="text-lg text-[#540945]">₹{totalPayable}</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Interactive Paytm Payment Gateway Modal */}
      <PaytmModal
        amount={totalPayable}
        isOpen={isPaytmModalOpen}
        onClose={() => setIsPaytmModalOpen(false)}
        onSuccess={handlePaytmSuccess}
      />

      <Footer />
      <BottomNav />
    </div>
  );
}
