"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import CartDrawer from "./CartDrawer";
import { useCart } from "@/context/CartContext";

export default function GlobalCartDrawer() {
  const router = useRouter();
  const { isCartDrawerOpen, closeCartDrawer } = useCart();

  useEffect(() => {
    router.prefetch("/cart");
    router.prefetch("/checkout");
  }, [router]);

  return <CartDrawer isOpen={isCartDrawerOpen} onClose={closeCartDrawer} />;
}
