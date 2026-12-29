"use client";

import React, { useState } from "react";
import { X, ShieldCheck, QrCode, Smartphone, CreditCard, Building2, CheckCircle2 } from "lucide-react";

interface PaytmModalProps {
  amount: number;
  orderId?: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (txnId: string) => void;
}

export default function PaytmModal({
  amount,
  orderId = "MSH-" + Math.floor(100000 + Math.random() * 900000),
  isOpen,
  onClose,
  onSuccess,
}: PaytmModalProps) {
  const [activeTab, setActiveTab] = useState<"upi" | "wallet" | "card" | "netbanking">("upi");
  const [upiId, setUpiId] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  if (!isOpen) return null;

  const handleSimulatePayment = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setIsCompleted(true);
      setTimeout(() => {
        const txnId = "PTM_" + Math.random().toString(36).substring(2, 10).toUpperCase();
        onSuccess(txnId);
      }, 1200);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-3 sm:p-4 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-gray-100 flex flex-col max-h-[90vh]">
        {/* Paytm Header */}
        <div className="bg-[#002E6E] text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Paytm Logo SVG */}
            <div className="bg-white px-2.5 py-1 rounded">
              <span className="font-black text-[#002E6E] text-lg tracking-tight">
                pay<span className="text-[#00B9F5]">tm</span>
              </span>
            </div>
            <div>
              <p className="text-xs text-blue-200">Payment Gateway</p>
              <p className="text-xs font-semibold text-white">Order: {orderId}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-right">
              <span className="text-[10px] text-blue-200 block">Total Amount</span>
              <span className="text-lg font-bold text-white">₹{amount}</span>
            </span>
            <button
              onClick={onClose}
              disabled={isProcessing}
              className="text-white/80 hover:text-white p-1 ml-2 rounded-full hover:bg-white/10 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Security bar */}
        <div className="bg-blue-50 px-4 py-2 border-b border-blue-100 flex items-center justify-between text-xs text-[#002E6E]">
          <div className="flex items-center gap-1.5 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>100% Safe & PCI-DSS 256-Bit Encrypted</span>
          </div>
          <span className="text-[11px] bg-blue-100 text-[#002E6E] px-2 py-0.5 rounded font-mono">
            TEST / SANDBOX
          </span>
        </div>

        {/* Modal Body */}
        {isCompleted ? (
          <div className="p-8 text-center flex flex-col items-center justify-center my-auto">
            <CheckCircle2 className="w-16 h-16 text-emerald-500 animate-bounce mb-3" />
            <h3 className="text-xl font-bold text-gray-900">Payment Successful!</h3>
            <p className="text-xs text-gray-600 mt-1">
              ₹{amount} received via Paytm Gateway. Confirming your Meesho order...
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {/* Payment Method Tabs */}
            <div className="grid grid-cols-4 gap-1.5 p-1 bg-gray-100 rounded-lg text-xs font-medium text-gray-600 mb-5">
              <button
                type="button"
                onClick={() => setActiveTab("upi")}
                className={`py-2 px-1 rounded-md flex flex-col items-center gap-1 transition ${
                  activeTab === "upi" ? "bg-white text-[#002E6E] font-bold shadow-xs" : "hover:text-gray-900"
                }`}
              >
                <QrCode className="w-4 h-4" />
                <span>UPI / QR</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("wallet")}
                className={`py-2 px-1 rounded-md flex flex-col items-center gap-1 transition ${
                  activeTab === "wallet" ? "bg-white text-[#002E6E] font-bold shadow-xs" : "hover:text-gray-900"
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span>Wallet</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("card")}
                className={`py-2 px-1 rounded-md flex flex-col items-center gap-1 transition ${
                  activeTab === "card" ? "bg-white text-[#002E6E] font-bold shadow-xs" : "hover:text-gray-900"
                }`}
              >
                <CreditCard className="w-4 h-4" />
                <span>Cards</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("netbanking")}
                className={`py-2 px-1 rounded-md flex flex-col items-center gap-1 transition ${
                  activeTab === "netbanking" ? "bg-white text-[#002E6E] font-bold shadow-xs" : "hover:text-gray-900"
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>NetBanking</span>
              </button>
            </div>

            {/* Tab 1: UPI & QR Code */}
            {activeTab === "upi" && (
              <div className="flex flex-col items-center text-center">
                <p className="text-xs font-semibold text-gray-700 mb-2">
                  Scan Paytm QR code using any UPI App
                </p>
                <div className="border-2 border-dashed border-[#00B9F5] p-3 rounded-xl bg-gray-50 mb-3 shadow-inner">
                  {/* Generated simulated QR Code */}
                  <div className="w-40 h-40 bg-white border border-gray-200 rounded-lg flex flex-col items-center justify-center p-2 relative shadow-xs">
                    <QrCode className="w-32 h-32 text-gray-800" />
                    <span className="absolute bottom-1 text-[9px] font-mono text-gray-500 font-bold bg-white px-1">
                      PAY ₹{amount}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs text-gray-500 mb-4">
                  <span className="font-semibold text-gray-700">Supported:</span>
                  <span className="bg-gray-100 px-2 py-0.5 rounded text-[11px] font-semibold text-blue-700">Paytm</span>
                  <span className="bg-gray-100 px-2 py-0.5 rounded text-[11px] font-semibold text-indigo-700">PhonePe</span>
                  <span className="bg-gray-100 px-2 py-0.5 rounded text-[11px] font-semibold text-emerald-700">GPay</span>
                  <span className="bg-gray-100 px-2 py-0.5 rounded text-[11px] font-semibold text-orange-700">BHIM</span>
                </div>

                <div className="w-full flex items-center gap-2 mb-4">
                  <div className="flex-1 h-px bg-gray-200"></div>
                  <span className="text-[11px] text-gray-400 uppercase font-medium">Or enter VPA / UPI ID</span>
                  <div className="flex-1 h-px bg-gray-200"></div>
                </div>

                <div className="w-full flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. 9876543210@paytm"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-[#002E6E]"
                  />
                  <button
                    onClick={handleSimulatePayment}
                    disabled={isProcessing}
                    className="bg-[#002E6E] hover:bg-[#002050] text-white text-xs font-semibold px-4 py-2 rounded-lg transition"
                  >
                    Verify & Pay
                  </button>
                </div>
              </div>
            )}

            {/* Tab 2: Paytm Wallet */}
            {activeTab === "wallet" && (
              <div className="space-y-4">
                <div className="border border-blue-200 bg-blue-50/50 p-4 rounded-xl flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-[#002E6E]">Paytm Wallet Balance</p>
                    <p className="text-sm font-semibold text-gray-800">Available: ₹2,450.00</p>
                  </div>
                  <span className="text-xs text-emerald-600 font-bold bg-emerald-50 px-2 py-1 rounded border border-emerald-200">
                    Sufficient Balance
                  </span>
                </div>
                <p className="text-xs text-gray-500">
                  Click the button below to pay directly from your linked Paytm Wallet.
                </p>
              </div>
            )}

            {/* Tab 3: Debit / Credit Card */}
            {activeTab === "card" && (
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">Card Number</label>
                  <input
                    type="text"
                    placeholder="4111 2222 3333 4444"
                    maxLength={19}
                    defaultValue="4315 8899 0012 3456"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs font-mono focus:border-[#002E6E] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-700 mb-1">Expiry Date</label>
                    <input
                      type="text"
                      placeholder="MM/YY"
                      defaultValue="08/28"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs font-mono focus:border-[#002E6E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-700 mb-1">CVV</label>
                    <input
                      type="password"
                      placeholder="123"
                      maxLength={4}
                      defaultValue="889"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs font-mono focus:border-[#002E6E] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Tab 4: Net Banking */}
            {activeTab === "netbanking" && (
              <div className="grid grid-cols-3 gap-2">
                {["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Paytm Payments Bank", "Kotak Bank"].map(
                  (bank) => (
                    <button
                      key={bank}
                      onClick={handleSimulatePayment}
                      className="p-3 border border-gray-200 rounded-lg text-[11px] font-medium text-gray-700 hover:border-[#002E6E] hover:bg-blue-50 text-center transition"
                    >
                      {bank}
                    </button>
                  )
                )}
              </div>
            )}

            {/* Action simulation button */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <button
                onClick={handleSimulatePayment}
                disabled={isProcessing}
                className="w-full bg-[#00B9F5] hover:bg-[#009FD4] text-white font-bold py-3 rounded-xl text-sm transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Processing with Paytm...</span>
                  </>
                ) : (
                  <>
                    <span>Pay ₹{amount} Securely via Paytm</span>
                  </>
                )}
              </button>
              <p className="text-[10px] text-gray-400 text-center mt-2">
                Merchant: Meesho Marketplace Pvt Ltd | 100% Refund Guarantee
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
