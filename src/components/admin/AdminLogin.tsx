"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Lock, ArrowLeft, Eye, EyeOff, ShieldCheck } from "lucide-react";
import MeeshoLogo from "@/components/MeeshoLogo";

interface AdminLoginProps {
  usingDefaultPassword: boolean;
  onSuccess: () => void;
}

export default function AdminLogin({
  usingDefaultPassword,
  onSuccess,
}: AdminLoginProps) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setError(data?.error || "Invalid admin password");
        return;
      }
      onSuccess();
    } catch {
      setError("Network error while signing in");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <MeeshoLogo size="sm" variant="badge" />
            <div>
              <h1 className="text-base font-extrabold text-gray-900">
                Admin Panel
              </h1>
              <p className="text-[11px] text-gray-500">
                Products & Store Configurations
              </p>
            </div>
          </div>
          <Link
            href="/"
            className="text-xs font-semibold text-gray-500 hover:text-[#540945] flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Store
          </Link>
        </div>

        <div className="bg-[#FDF4FA] border border-[#540945]/15 rounded-xl p-3.5 mb-5 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#540945] flex-shrink-0 mt-0.5" />
          <div className="text-[11px] text-gray-700 leading-relaxed">
            <p className="font-bold text-[#540945]">Protected Admin Session</p>
            {usingDefaultPassword ? (
              <p className="mt-0.5">
                No <code className="bg-white px-1 py-0.5 rounded border text-[10px]">ADMIN_PASSWORD</code> env var is set. Use the default dev PIN{" "}
                <code className="bg-white px-1.5 py-0.5 rounded border font-bold text-[#540945]">
                  admin123
                </code>{" "}
                or set <code className="bg-white px-1 py-0.5 rounded border text-[10px]">ADMIN_PASSWORD</code> in <code className="bg-white px-1 py-0.5 rounded border text-[10px]">.env.local</code>.
              </p>
            ) : (
              <p className="mt-0.5">
                Enter your configured <code className="bg-white px-1 py-0.5 rounded border text-[10px]">ADMIN_PASSWORD</code> to manage catalog, orders, and settings.
              </p>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Admin Password / PIN
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full pl-9 pr-10 py-2.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-[#540945]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-600 cursor-pointer"
                aria-label="Toggle password visibility"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#540945] hover:bg-[#3D0632] text-white font-bold py-2.5 rounded-lg text-xs transition cursor-pointer disabled:opacity-60"
          >
            {submitting ? "Verifying..." : "Unlock Admin Panel"}
          </button>
        </form>
      </div>
    </div>
  );
}
