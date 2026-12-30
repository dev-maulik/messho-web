"use client";

import React, { useEffect, useState } from "react";
import { Clock } from "lucide-react";

interface OfferTimerProps {
  initialSeconds?: number;
  compact?: boolean;
}

export default function OfferTimer({
  initialSeconds = 14 * 60 + 47,
  compact = false,
}: OfferTimerProps) {
  const [secondsLeft, setSecondsLeft] = useState<number>(initialSeconds);

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : initialSeconds));
    }, 1000);
    return () => clearInterval(id);
  }, [initialSeconds]);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div
      className={`inline-flex items-center justify-center gap-1 bg-[#FFE8CD] rounded px-2 font-bold text-[#9F2089] tabular-nums whitespace-nowrap ${
        compact ? "h-[22px] text-[11px]" : "h-[24px] text-xs"
      }`}
    >
      <Clock className="w-3 h-3 text-[#EC803D] flex-shrink-0" />
      <span>
        {hrs}h : {mins}m : {secs}s
      </span>
    </div>
  );
}
