import { CartItem } from "@/types";

export interface B2G1Summary {
  totalQty: number;
  totalFreeItems: number;
  b2g1Discount: number;
  rawSubtotal: number;
  effectiveSubtotal: number;
  freeUnitsByKey: Record<string, number>;
}

/**
 * Computes "Buy 2 Get 1 Free" savings: for every 3 total units in cart,
 * the cheapest units become free (matching reference storefront logic).
 */
export function calculateB2G1Offer(
  items: { key: string; unitPrice: number; quantity: number }[]
): B2G1Summary {
  let totalQty = 0;
  let rawSubtotal = 0;
  const units: { key: string; unitPrice: number }[] = [];

  for (const item of items) {
    const qty = Math.max(0, Math.floor(item.quantity));
    const price = Math.max(0, Number(item.unitPrice) || 0);
    totalQty += qty;
    rawSubtotal += price * qty;
    for (let i = 0; i < qty; i++) {
      units.push({ key: item.key, unitPrice: price });
    }
  }

  const totalFreeItems = Math.floor(totalQty / 3);
  units.sort((a, b) => a.unitPrice - b.unitPrice);

  let b2g1Discount = 0;
  const freeUnitsByKey: Record<string, number> = {};

  for (let i = 0; i < totalFreeItems; i++) {
    const u = units[i];
    if (!u) break;
    b2g1Discount += u.unitPrice;
    freeUnitsByKey[u.key] = (freeUnitsByKey[u.key] || 0) + 1;
  }

  return {
    totalQty,
    totalFreeItems,
    b2g1Discount,
    rawSubtotal,
    effectiveSubtotal: Math.max(0, rawSubtotal - b2g1Discount),
    freeUnitsByKey,
  };
}

export function cartItemKey(item: CartItem): string {
  return `${item.product.id}__${item.selectedSize}`;
}
