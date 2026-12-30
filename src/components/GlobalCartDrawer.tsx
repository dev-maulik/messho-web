"use client";

import CartDrawer from "./CartDrawer";
import { useCart } from "@/context/CartContext";

export default function GlobalCartDrawer() {
  const { isCartDrawerOpen, closeCartDrawer } = useCart();
  return <CartDrawer isOpen={isCartDrawerOpen} onClose={closeCartDrawer} />;
}
