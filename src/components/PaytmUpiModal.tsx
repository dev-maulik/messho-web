"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  Loader2,
  Clock,
  XCircle,
  RefreshCw,
} from "lucide-react";
import {
  UPI_APP_OPTIONS,
  UpiAppId,
  UpiAppOption,
  buildGenericUpiUrl,
  buildUpiAppDeepLink,
} from "@/lib/upi";

const PROCESSING_TIMEOUT_SECONDS = 5 * 60; // 5 minutes
const POLL_INTERVAL_MS = 2000;

interface PaytmUpiModalProps {
  isOpen: boolean;
  amount: number;
  orderId: string;
  merchantUpiId: string;
  merchantName: string;
  initialApp: UpiAppId;
  enabledApps?: UpiAppOption[];
  requireUtr: boolean;
  onClose: () => void;
  onRetryPayment?: () => Promise<void> | void;
  onConfirmPayment: (payload: { app: UpiAppId; txnId: string }) => Promise<void> | void;
}

export default function PaytmUpiModal({
  isOpen,
  amount,
  orderId,
  merchantUpiId,
  merchantName,
  initialApp,
  enabledApps,
  requireUtr,
  onClose,
  onRetryPayment,
  onConfirmPayment,
}: PaytmUpiModalProps) {
  const visibleApps = useMemo(
    () => (enabledApps && enabledApps.length > 0 ? enabledApps : UPI_APP_OPTIONS),
    [enabledApps]
  );
  const [selectedApp, setSelectedApp] = useState<UpiAppId>(initialApp);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [utrInput, setUtrInput] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Auto-detect processing state (used when requireUtr === false)
  const [phase, setPhase] = useState<"processing" | "success" | "failed">("processing");
  const [secondsLeft, setSecondsLeft] = useState<number>(PROCESSING_TIMEOUT_SECONDS);
  const [failReason, setFailReason] = useState<string>("");
  const [detectedTxnId, setDetectedTxnId] = useState<string>("");
  const completedRef = useRef(false);

  const activeApp = useMemo(
    () => visibleApps.find((a) => a.id === selectedApp) || visibleApps[0],
    [visibleApps, selectedApp]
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

  // Generate UPI QR code locally only when manual UTR / QR modal is used
  useEffect(() => {
    if (!isOpen || !requireUtr) return;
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
  }, [isOpen, requireUtr, genericUpiUrl]);

  const markTimedOutOrFailed = useCallback(
    async (reason: string) => {
      if (completedRef.current) return;
      completedRef.current = true;
      setFailReason(reason);
      setPhase("failed");
      try {
        await fetch("/api/paytm/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId, status: "FAILED" }),
        });
      } catch {}
    },
    [orderId]
  );

  const checkStatusOnce = useCallback(async () => {
    if (!isOpen || requireUtr || completedRef.current || !orderId) return;
    try {
      const res = await fetch(
        `/api/paytm/status?orderId=${encodeURIComponent(orderId)}&_=${Date.now()}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      if (!data?.success || completedRef.current) return;

      if (data.paymentStatus === "PAID") {
        completedRef.current = true;
        const appTag = activeApp.shortLabel.toUpperCase().replace(/\s+/g, "");
        const txnId = data.paytmTransactionId || `${appTag}_AUTO_${Date.now()}`;
        setDetectedTxnId(txnId);
        setPhase("success");
        setTimeout(() => {
          onConfirmPayment({ app: selectedApp, txnId });
        }, 1100);
      } else if (data.paymentStatus === "FAILED") {
        completedRef.current = true;
        setFailReason(data.failureReason || "Payment was declined or cancelled.");
        setPhase("failed");
      }
    } catch {
      // Ignore transient polling errors
    }
  }, [isOpen, requireUtr, orderId, activeApp.shortLabel, selectedApp, onConfirmPayment]);

  // 5-minute reverse countdown + fast return-to-app + 2s polling + Android native UPI result listener
  useEffect(() => {
    if (!isOpen || requireUtr || phase !== "processing") return;

    const countdownInterval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(countdownInterval);
          void markTimedOutOrFailed("Payment verification timed out after 5 minutes.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    const pollInterval = setInterval(() => {
      void checkStatusOnce();
    }, POLL_INTERVAL_MS);

    const handleReturnToApp = () => {
      if (document.visibilityState === "hidden") return;
      void checkStatusOnce();
      setTimeout(() => {
        void checkStatusOnce();
      }, 900);
    };

    const handleNativeUpiResult = (event: Event) => {
      const detail = (
        event as CustomEvent<{
          status?: string;
          txnId?: string;
          reason?: string;
        }>
      )?.detail;
      if (!detail || completedRef.current) return;

      if (detail.status === "PAID") {
        completedRef.current = true;
        const appTag = activeApp.shortLabel.toUpperCase().replace(/\s+/g, "");
        const txnId = detail.txnId || `${appTag}_NATIVE_${Date.now()}`;
        setDetectedTxnId(txnId);
        setPhase("success");
        setTimeout(() => {
          onConfirmPayment({ app: selectedApp, txnId });
        }, 900);
      } else if (detail.status === "FAILED") {
        void markTimedOutOrFailed(
          detail.reason || "Payment failed or cancelled in UPI app."
        );
      }
    };

    document.addEventListener("visibilitychange", handleReturnToApp);
    window.addEventListener("focus", handleReturnToApp);
    window.addEventListener("pageshow", handleReturnToApp);
    window.addEventListener("meesho:upi-result", handleNativeUpiResult);

    return () => {
      clearInterval(countdownInterval);
      clearInterval(pollInterval);
      document.removeEventListener("visibilitychange", handleReturnToApp);
      window.removeEventListener("focus", handleReturnToApp);
      window.removeEventListener("pageshow", handleReturnToApp);
      window.removeEventListener("meesho:upi-result", handleNativeUpiResult);
    };
  }, [
    isOpen,
    requireUtr,
    phase,
    activeApp.shortLabel,
    selectedApp,
    onConfirmPayment,
    checkStatusOnce,
    markTimedOutOrFailed,
  ]);

  if (!isOpen) return null;

  const formattedCountdown = `${String(Math.floor(secondsLeft / 60)).padStart(
    2,
    "0"
  )}:${String(secondsLeft % 60).padStart(2, "0")}`;

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(effectiveUpiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleConfirmManualUtr = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const cleanedUtr = utrInput.trim();

    if (cleanedUtr.length < 8) {
      setError("Please enter your 12-digit UPI / UTR reference number after paying.");
      return;
    }

    setSubmitting(true);
    try {
      const appTag = activeApp.shortLabel.toUpperCase().replace(/\s+/g, "");
      const txnId = `${appTag}_UTR_${cleanedUtr}`;
      await onConfirmPayment({ app: selectedApp, txnId });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = async () => {
    completedRef.current = false;
    setFailReason("");
    setSecondsLeft(PROCESSING_TIMEOUT_SECONDS);
    setPhase("processing");
    if (onRetryPayment) {
      await onRetryPayment();
    }
  };

  if (!requireUtr) {
    return (
      <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
        <div className="bg-white rounded-2xl w-72 h-72 sm:w-80 sm:h-80 p-5 shadow-2xl border border-gray-100 flex flex-col items-center justify-between text-center">
          {/* Top badge */}
          <div className="w-full flex items-center justify-between text-[11px]">
            <span className="font-black text-[#002E6E]">
              pay<span className="text-[#00B9F5]">tm</span>{" "}
              <span className="font-semibold text-gray-500">UPI</span>
            </span>
            <span className="font-mono font-bold text-gray-700">₹{amount}</span>
          </div>

          {/* Center State */}
          {phase === "success" ? (
            <div className="flex flex-col items-center justify-center space-y-2 my-auto">
              <div className="w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                <CheckCircle2 className="w-10 h-10 animate-bounce" />
              </div>
              <h3 className="text-base font-extrabold text-gray-900">
                Payment Successful!
              </h3>
              <p className="text-[11px] text-gray-500">
                Confirming your order...
              </p>
              {detectedTxnId && (
                <p className="text-[10px] font-mono text-gray-400 truncate max-w-[220px]">
                  {detectedTxnId}
                </p>
              )}
            </div>
          ) : phase === "failed" ? (
            <div className="flex flex-col items-center justify-center space-y-2.5 my-auto w-full">
              <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center text-red-600">
                <XCircle className="w-10 h-10" />
              </div>
              <h3 className="text-base font-extrabold text-gray-900">
                Payment Failed
              </h3>
              <p className="text-[11px] text-gray-500 line-clamp-2 px-1">
                {failReason || "Could not verify payment."}
              </p>
              <div className="flex gap-2 w-full pt-1">
                <button
                  type="button"
                  onClick={handleRetry}
                  className="flex-1 bg-[#540945] hover:bg-[#3D0632] text-white font-bold py-2 rounded-xl text-xs inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  Retry
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-2 border border-gray-200 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center space-y-2.5 my-auto">
              <div className="w-14 h-14 rounded-full bg-[#FDF4FA] border border-[#540945]/15 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-[#540945] animate-spin" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-gray-900">
                  Processing Payment
                </h3>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Waiting for {activeApp.name}
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 bg-[#FDF4FA] border border-[#540945]/20 text-[#540945] font-mono text-lg font-black px-3.5 py-1 rounded-full">
                <Clock className="w-4 h-4" />
                <span>{formattedCountdown}</span>
              </div>
              <p className="text-[10px] font-mono text-gray-400">{orderId}</p>
            </div>
          )}

          {/* Bottom minimal actions during processing */}
          {phase === "processing" ? (
            <div className="w-full flex items-center justify-between text-[11px] pt-1 border-t border-gray-100">
              <a
                href={appDeepLink}
                className="font-bold text-[#002E6E] hover:underline"
              >
                Re-open {activeApp.shortLabel}
              </a>
              <button
                type="button"
                onClick={() => void markTimedOutOrFailed("Payment cancelled by user.")}
                className="font-bold text-red-600 hover:underline cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <div className="text-[10px] text-gray-400 font-mono">{orderId}</div>
          )}
        </div>
      </div>
    );
  }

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
              disabled={submitting || phase === "success"}
              className="text-white/80 hover:text-white p-1 rounded-full hover:bg-white/10 transition cursor-pointer disabled:opacity-40"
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
          {!requireUtr && phase === "processing" ? (
            <span className="font-mono text-xs font-black bg-white text-[#540945] px-2.5 py-0.5 rounded-full border border-[#540945]/25 inline-flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formattedCountdown}
            </span>
          ) : (
            <span className="font-mono text-[10px] bg-white px-2 py-0.5 rounded border border-blue-200">
              NPCI UPI
            </span>
          )}
        </div>

        {/* AUTO-DETECT SUCCESS VIEW */}
        {!requireUtr && phase === "success" ? (
          <div className="p-8 text-center flex flex-col items-center justify-center my-auto space-y-3">
            <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
              <CheckCircle2 className="w-11 h-11 animate-bounce" />
            </div>
            <h3 className="text-lg font-extrabold text-gray-900">
              Payment Successful!
            </h3>
            <p className="text-xs text-gray-600">
              ₹{amount} received via {activeApp.name}. Confirming your order...
            </p>
            {detectedTxnId && (
              <p className="text-[11px] font-mono text-gray-400 bg-gray-50 px-3 py-1 rounded border border-gray-200">
                Ref: {detectedTxnId}
              </p>
            )}
          </div>
        ) : !requireUtr && phase === "failed" ? (
          /* AUTO-DETECT FAILED / EXPIRED VIEW */
          <div className="p-6 sm:p-8 text-center flex flex-col items-center justify-center my-auto space-y-3">
            <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center text-red-600">
              <XCircle className="w-11 h-11" />
            </div>
            <h3 className="text-lg font-extrabold text-gray-900">
              Payment Failed
            </h3>
            <p className="text-xs text-gray-600 max-w-xs">
              {failReason || "We could not confirm your UPI payment."}
            </p>
            <div className="pt-2 flex flex-col sm:flex-row gap-2 w-full">
              <button
                type="button"
                onClick={handleRetry}
                className="flex-1 bg-[#540945] hover:bg-[#3D0632] text-white font-bold py-2.5 px-4 rounded-xl text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry Payment
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          /* PROCESSING (5-MIN TIMER) OR MANUAL UTR MODE */
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {/* Live Processing Status Banner when requireUtr === false */}
            {!requireUtr && (
              <div className="bg-[#FDF4FA] border border-[#540945]/20 rounded-xl p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Loader2 className="w-5 h-5 text-[#540945] animate-spin flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#540945]">
                      Processing Payment...
                    </p>
                    <p className="text-[11px] text-gray-600">
                      Complete payment in {activeApp.name} or scan QR. Auto-detecting status...
                    </p>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className="text-[10px] text-gray-500 block font-semibold">
                    Expires in
                  </span>
                  <span className="text-base font-mono font-black text-[#540945]">
                    {formattedCountdown}
                  </span>
                </div>
              </div>
            )}

            {/* Enabled App Switcher Pills */}
            {visibleApps.length > 1 && (
              <div>
                <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">
                  Choose UPI App
                </p>
                <div
                  style={{ gridTemplateColumns: `repeat(${visibleApps.length}, minmax(0, 1fr))` }}
                  className="grid gap-1.5"
                >
                  {visibleApps.map((app) => {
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
            )}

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

            {/* Footer: Manual UTR Form when requireUtr === true, else Cancel button */}
            {requireUtr ? (
              <form onSubmit={handleConfirmManualUtr} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    UPI Transaction / UTR Reference No.{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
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
            ) : (
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[11px] text-gray-500">
                  Do not close this window until confirmed.
                </span>
                <button
                  type="button"
                  onClick={() => void markTimedOutOrFailed("Payment cancelled by user.")}
                  className="text-xs font-bold text-red-600 hover:underline flex-shrink-0 cursor-pointer"
                >
                  Cancel Payment
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
