import React from "react";
import Link from "next/link";
import Image from "next/image";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  variant?: "badge" | "horizontal";
}

export default function MeeshoLogo({
  className = "",
  size = "md",
  variant = "horizontal",
}: LogoProps) {
  const heights = {
    sm: "h-7",
    md: "h-9",
    lg: "h-11",
  };

  if (variant === "badge") {
    return (
      <Link href="/" className={`inline-block overflow-hidden rounded-lg shadow-xs hover:opacity-95 transition ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/meesho-logo.png"
          alt="Meesho"
          className={`${heights[size]} w-auto object-contain rounded-lg`}
        />
      </Link>
    );
  }

  // Exact reproduction of the logo in horizontal mobile-friendly layout
  return (
    <Link href="/" className={`inline-flex items-center gap-2 group ${className}`}>
      {/* Exact rounded plum badge with iconic orange 'm' from the uploaded image */}
      <div className="bg-[#540945] p-1.5 rounded-lg flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
        <svg
          viewBox="0 0 100 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-6 h-5"
        >
          {/* Iconic bold orange 'm' with rounded arches */}
          <path
            d="M15 68V32C15 23 22 16 31 16C40 16 47 23 47 32V68M47 32C47 23 54 16 63 16C72 16 79 23 79 32V68"
            stroke="#FFA800"
            strokeWidth="15"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Brand Typography */}
      <span className="font-extrabold text-xl tracking-tight text-[#540945] font-sans">
        meesho
      </span>
    </Link>
  );
}
