"use client";

import React from "react";

interface CheckoutStepperProps {
  activeStep: 1 | 2 | 3 | 4;
  onStepClick?: (step: 1 | 2 | 3 | 4) => void;
}

const STEPS: { id: 1 | 2 | 3 | 4; label: string }[] = [
  { id: 1, label: "Cart" },
  { id: 2, label: "Address" },
  { id: 3, label: "Payment" },
  { id: 4, label: "Summary" },
];

export default function CheckoutStepper({
  activeStep,
  onStepClick,
}: CheckoutStepperProps) {
  return (
    <div className="max-w-xl mx-auto pt-2.5 pb-1 px-3">
      <div className="flex items-start justify-between">
        {STEPS.map((step, idx) => {
          const isCompleted = activeStep > step.id;
          const isActive = activeStep === step.id;
          const isClickable = isCompleted && Boolean(onStepClick);

          return (
            <React.Fragment key={step.id}>
              <button
                type="button"
                disabled={!isClickable}
                onClick={() => isClickable && onStepClick?.(step.id)}
                className={`flex flex-col items-center gap-1 min-w-[46px] ${
                  isClickable ? "cursor-pointer" : "cursor-default"
                }`}
              >
                {isCompleted ? (
                  <span
                    className="w-5 h-5 rounded-full bg-[#5585F8] text-white flex items-center justify-center shadow-2xs"
                    aria-label={`${step.label} completed`}
                  >
                    <svg
                      width="11"
                      height="9"
                      viewBox="0 0 11 9"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M1 4.5L4 7.5L10 1.5"
                        stroke="white"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                ) : (
                  <span
                    className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center border ${
                      isActive
                        ? "border-[#5585F8] text-[#5585F8] bg-white ring-2 ring-[#5585F8]/15"
                        : "border-[#CECEDE] bg-white text-[#8B8BA3]"
                    }`}
                  >
                    {step.id}
                  </span>
                )}
                <span
                  className={`text-[11px] leading-tight ${
                    isActive
                      ? "text-[#353543] font-bold"
                      : isCompleted
                      ? "text-[#5585F8] font-semibold"
                      : "text-[#8B8BA3] font-medium"
                  }`}
                >
                  {step.label}
                </span>
              </button>

              {idx < STEPS.length - 1 && (
                <div
                  className={`flex-1 h-[2px] mt-[9px] mx-1 ${
                    activeStep > step.id ? "bg-[#5585F8]" : "bg-[#EAEAF2]"
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
