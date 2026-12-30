"use client";

import React, { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import {
  X,
  ShieldCheck,
  Copy,
  Check,
  ExternalLink,
  CheckCircle2,
  QrCode,
  AlertCircle,
} from "lucide-react";
import {
  UPI_APP_OPTIONS,
  UpiAppId,
  buildGenericUpiUrl,
  buildUpiAppDeepLink,
} from "@/lib/upi";

interface PaytmUpiModalProps {
  isOpen: boolean;
  amount: number;
  orderId: string;
  merchantUpiId: string;
  merchantName: string;
  initialApp: UpiAppId;
  requireUtr: boolean;
  onClose: () => void;
  onConfirmPayment: (payload: { app: UpiAppId; txnId: string }) => Promise<void> | void;
}

export default function PaytmUpiModal({
  isOpen,
  amount,
  orderId,
  merchantUpiId,
  merchantName,
  initialApp,
  requireUtr,
  onClose,
  onConfirmPayment,
}: PaytmUpiModalProps) {
  const [selectedApp, setSelectedApp] = useState<UpiAppId>(initialApp);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [utrInput, setUtrInput] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const activeApp = useMemo(
    () => UPI_APP_OPTIONS.find((a) => a.id === selectedApp) || UPI_APP_OPTIONS[3],
    [selectedApp]
  );

  const effectiveUpiId = merchantUpiId.trim() || "meesho@paytm";
  const effectiveMerchantName = merchantName.trim() || "Meesho Store";

  const genericUpiUrl = useMemo(
    () =>
      buildGenericUpiUrl({
        upiId: effectiveUpiId,
        merchantName: effectiveMerchantName,
        orderId,
        amount,
      }),
    [effectiveUpiId, effectiveMerchantName, orderId, amount]
  );

  const appDeepLink = useMemo(
    () =>
      buildUpiAppDeepLink(selectedApp, {
        upiId: effectiveUpiId,
        merchantName: effectiveMerchantName,
        orderId,
        amount,
      }),
    [selectedApp, effectiveUpiId, effectiveMerchantName, orderId, amount]
  );

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    QRCode.toDataURL(genericUpiUrl, {
      width: 240,
      margin: 2,
      color: { dark: "#111827", light: "#FFFFFF" },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isOpen, genericUpiUrl]);

  if (!isOpen) return null;

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(effectiveUpiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const cleanedUtr = utrInput.trim();

    if (requireUtr && cleanedUtr.length < 8) {
      setError("Please enter your 12-digit UPI / UTR reference number after paying.");
      return;
    }

    setSubmitting(true);
    try {
      const appTag = activeApp.shortLabel.toUpperCase().replace(/\s+/g, "");
      const txnId = cleanedUtr
        ? `${appTag}_UTR_${cleanedUtr}`
        : `${appTag}_UPI_${Date.now()}`;
      await onConfirmPayment({ app: selectedApp, txnId });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-3 sm:p-4 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-gray-100 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-[#002E6E] text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-white px-2 py-1 rounded">
              <span className="font-black text-[#002E6E] text-sm tracking-tight">
                pay<span className="text-[#00B9F5]">tm</span>
              </span>
            </div>
            <div>
              <p className="text-[11px] text-blue-200">Merchant UPI Payment</p>
              <p className="text-xs font-bold text-white">{orderId}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="text-right">
              <span className="text-[10px] text-blue-200 block">Payable</span>
              <span className="text-base font-black text-white">₹{amount}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="text-white/80 hover:text-white p-1 rounded-full hover:bg-white/10 transition cursor-pointer"
              aria-label="Close payment modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Trust strip */}
        <div className="bg-blue-50 px-4 py-2 border-b border-blue-100 flex items-center justify-between text-[11px] text-[#002E6E]">
          <span className="flex items-center gap-1.5 font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Direct Merchant UPI • 0% Extra Fee
          </span>
          <span className="font-mono text-[10px] bg-white px-2 py-0.5 rounded border border-blue-200">
            NPCI UPI
          </span>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* 4 App Switcher Pills */}
          <div>
            <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">
              Choose UPI App
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {UPI_APP_OPTIONS.map((app) => {
                const isSelected = selectedApp === app.id;
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => setSelectedApp(app.id)}
                    className={`py-2 px-1 rounded-xl border-2 text-center transition cursor-pointer ${
                      isSelected
                        ? "border-[#540945] bg-[#FDF4FA]"
                        : "border-gray-200 bg-white hover:border-gray-300"
                    }`}
                  >
                    <span
                      style={{ color: app.accentColor }}
                      className="block text-[11px] font-black leading-tight"
                    >
                      {app.badgeText}
                    </span>
                    <span className="block text-[10px] text-gray-600 font-semibold mt-0.5 truncate">
                      {app.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* QR Code & Merchant UPI ID */}
          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 flex flex-col items-center text-center">
            <div className="bg-white p-2.5 rounded-xl border border-gray-200 shadow-2xs">
              {qrDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrDataUrl}
                  alt="Paytm Merchant UPI QR Code"
                  className="w-40 h-40 object-contain"
                />
              ) : (
                <div className="w-40 h-40 flex items-center justify-center text-gray-400">
                  <QrCode className="w-10 h-10" />
                </div>
              )}
            </div>

            <p className="text-xs font-bold text-gray-900 mt-2.5">
              Scan with {activeApp.name} or any UPI app
            </p>
            <p className="text-[11px] text-gray-500 mt-0.5">
              Paying to <strong>{effectiveMerchantName}</strong>
            </p>

            {/* Copyable Merchant UPI ID */}
            <div className="mt-3 w-full flex items-center justify-between gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2">
              <div className="text-left min-w-0">
                <span className="text-[10px] text-gray-400 block uppercase font-bold">
                  Paytm Merchant UPI ID
                </span>
                <span className="text-xs font-mono font-bold text-gray-900 truncate block">
                  {effectiveUpiId}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyUpi}
                className="px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-700 inline-flex items-center gap-1 flex-shrink-0 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            {/* 1-Tap Mobile UPI App Deep Link */}
            <div className="mt-3 w-full space-y-1.5">
              <a
                href={appDeepLink}
                style={{ backgroundColor: activeApp.accentColor }}
                className="w-full text-white font-bold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-xs hover:opacity-95 transition"
              >
                <span>Open {activeApp.name} to Pay ₹{amount}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              {selectedApp !== "all_upi" && (
                <a
                  href={genericUpiUrl}
                  className="block text-[11px] font-semibold text-[#002E6E] hover:underline pt-0.5"
                >
                  Or open default UPI app selector
                </a>
              )}
            </div>
          </div>

          {/* UTR / Reference + Confirm Form */}
          <form onSubmit={handleConfirm} className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                UPI Transaction / UTR Reference No.{" "}
                {requireUtr ? (
                  <span className="text-red-500">*</span>
                ) : (
                  <span className="text-gray-400">(Optional)</span>
                )}
              </label>
              <input
                type="text"
                value={utrInput}
                onChange={(e) => setUtrInput(e.target.value)}
                placeholder="e.g. 436512345678 (12-digit UTR)"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs font-mono focus:outline-none focus:border-[#540945]"
              />
            </div>

            {error && (
              <p className="text-[11px] font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{error}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-xs transition shadow-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {submitting
                  ? "Confirming Order..."
                  : `I Have Paid ₹${amount} • Confirm Order`}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
