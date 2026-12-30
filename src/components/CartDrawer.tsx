"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, Trash2, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { cartItemKey } from "@/lib/b2g1";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [navigatingFromPath, setNavigatingFromPath] = useState<string | null>(null);
  const isNavigating = isOpen && navigatingFromPath === pathname && pathname !== "/cart";
  const {
    cart,
    updateQuantity,
    removeFromCart,
    deliveryFee,
    subtotalPrice,
    freeUnitsByKey,
    totalPayable,
  } = useCart();

  useEffect(() => {
    if (isOpen) {
      router.prefetch("/cart");
      router.prefetch("/checkout");
    }
  }, [isOpen, router]);

  useEffect(() => {
    if (isOpen && navigatingFromPath !== null && navigatingFromPath !== pathname && pathname === "/cart") {
      onClose();
    }
  }, [isOpen, navigatingFromPath, pathname, onClose]);

  if (!isOpen) return null;

  const handleConfirmOrder = () => {
    if (pathname === "/cart") {
      onClose();
      return;
    }
    setNavigatingFromPath(pathname);
    router.push("/cart");
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/45 flex justify-end transition-opacity"
      onClick={onClose}
    >
      {/* Right Slide-Out Drawer matching Reference "Your Cart" Screenshot */}
      <aside
        className="w-[86vw] max-w-[400px] bg-white h-[100dvh] max-h-[100dvh] shadow-2xl flex flex-col justify-between overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        aria-label="Your Cart"
      >
        {/* Drawer Header */}
        <div className="px-4 py-3.5 border-b border-[#EAEAF2] flex items-center justify-between bg-white">
          <h2 className="text-[15px] font-bold text-[#353543]">Your Cart</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#616173] hover:text-[#353543] cursor-pointer"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Cart Items */}
        <div className="flex-1 overflow-y-auto px-4 py-2 divide-y divide-[#EAEAF2]">
          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <p className="text-sm font-bold text-[#353543]">Your Cart is Empty</p>
              <p className="text-xs text-[#616173]">
                Add 3 items to get Buy 2 Get 1 Free!
              </p>
            </div>
          ) : (
            cart.map((item) => {
              const key = cartItemKey(item);
              const freeUnits = freeUnitsByKey[key] || 0;
              const paddedQty =
                item.quantity < 10 ? `0${item.quantity}` : `${item.quantity}`;

              return (
                <div key={key} className="py-3.5 flex gap-3">
                  {/* Product Square Image */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-16 h-16 rounded-md object-cover border border-[#EAEAF2] flex-shrink-0"
                  />

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-medium text-[#353543] line-clamp-1">
                        {item.product.name}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.product.id, item.selectedSize)}
                        className="text-[#8B8BA3] hover:text-[#ED3843] p-0.5 flex-shrink-0 cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-1 flex items-baseline gap-2 text-xs">
                      <span className="font-bold text-[#353543]">₹{item.product.price}</span>
                      <span className="text-[#8B8BA3] line-through">
                        ₹{item.product.mrp}
                      </span>
                    </div>

                    {/* Qty Label + Stepper */}
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[#616173]">
                        Qty :{paddedQty}
                      </span>

                      <div className="flex items-center border border-[#EAEAF2] rounded overflow-hidden text-xs bg-[#F8F8FA]">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.product.id,
                              item.selectedSize,
                              item.quantity - 1
                            )
                          }
                          className="w-7 h-6 flex items-center justify-center text-[#353543] hover:bg-[#EAEAF2] font-bold cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-7 h-6 flex items-center justify-center bg-white text-[#353543] font-semibold text-[11px]">
                          {paddedQty}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.product.id,
                              item.selectedSize,
                              item.quantity + 1
                            )
                          }
                          className="w-7 h-6 flex items-center justify-center text-[#353543] hover:bg-[#EAEAF2] font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Green Buy 2 Get 1 Free Offer Text */}
                    <div className="mt-2 text-[11px] font-semibold text-[#038D63] leading-snug">
                      <p>Offer: Buy 2 Get 1 Free 🎁</p>
                      <p>
                        You got{" "}
                        <strong className="text-[#ED3843]">{freeUnits}</strong>{" "}
                        item(s) free!
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Cart Footer matching Reference Screenshot */}
        {cart.length > 0 && (
          <div className="border-t border-[#EAEAF2] bg-white px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-3 flex-shrink-0">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#353543]">
                <span>Cart Total:</span>
                <span>₹{subtotalPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#353543] pb-1.5 border-b border-dashed border-[#8B8BA3]">
                <span>Shipping:</span>
                <span className="font-semibold">
                  {deliveryFee === 0 ? "FREE" : `₹${deliveryFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-[#353543] font-bold pt-0.5 text-[13px]">
                <span>To Pay:</span>
                <span>₹{totalPayable.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <div>
                <p className="text-lg font-extrabold text-[#353543] leading-tight">
                  ₹{totalPayable.toFixed(2)}
                </p>
                <p className="text-[10px] text-[#616173]">Inclusive of all taxes</p>
              </div>
              <button
                type="button"
                onClick={handleConfirmOrder}
                disabled={isNavigating}
                className="flex-1 bg-[#B01C95] hover:bg-[#8E1577] text-white font-bold py-3 px-5 rounded-lg text-xs sm:text-sm transition shadow-xs cursor-pointer inline-flex items-center justify-center gap-1.5 disabled:opacity-80"
              >
                {isNavigating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Opening Cart...</span>
                  </>
                ) : (
                  "Confirm Order"
                )}
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
