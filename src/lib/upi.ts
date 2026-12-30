import { UpiAppId } from "@/types";
export type { UpiAppId };

export interface UpiAppOption {
  id: UpiAppId;
  name: string;
  shortLabel: string;
  subtitle: string;
  accentColor: string;
  badgeText: string;
}

export const UPI_APP_OPTIONS: UpiAppOption[] = [
  {
    id: "gpay",
    name: "Google Pay",
    shortLabel: "GPay",
    subtitle: "Pay directly via Google Pay UPI app",
    accentColor: "#1A73E8",
    badgeText: "G Pay",
  },
  {
    id: "phonepe",
    name: "PhonePe",
    shortLabel: "PhonePe",
    subtitle: "Instant payment via PhonePe app",
    accentColor: "#5F259F",
    badgeText: "PhonePe",
  },
  {
    id: "paytm",
    name: "Paytm",
    shortLabel: "Paytm",
    subtitle: "Pay via Paytm UPI / Paytm App",
    accentColor: "#002E6E",
    badgeText: "Paytm",
  },
  {
    id: "all_upi",
    name: "All UPI",
    shortLabel: "All UPI",
    subtitle: "BHIM, Amazon Pay, Cred, any UPI app or QR",
    accentColor: "#540945",
    badgeText: "UPI / QR",
  },
];

export function getEnabledUpiOptions(
  enabledMap?: Partial<Record<UpiAppId, boolean>> | null
): UpiAppOption[] {
  if (!enabledMap) return UPI_APP_OPTIONS;
  return UPI_APP_OPTIONS.filter((opt) => enabledMap[opt.id] !== false);
}

function encodeUtf8Base64(value: string): string {
  if (typeof TextEncoder !== "undefined") {
    const bytes = new TextEncoder().encode(value);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }
  return Buffer.from(value, "utf8").toString("base64");
}

export function buildUpiQueryString(params: {
  upiId: string;
  merchantName: string;
  orderId: string;
  amount: number;
}): string {
  const search = new URLSearchParams({
    pa: params.upiId.trim(),
    pn: params.merchantName.trim() || "Merchant",
    tr: params.orderId,
    tn: `Order ${params.orderId}`,
    am: Math.max(1, params.amount).toFixed(2),
    cu: "INR",
  });
  return search.toString();
}

export function buildGenericUpiUrl(params: {
  upiId: string;
  merchantName: string;
  orderId: string;
  amount: number;
}): string {
  return `upi://pay?${buildUpiQueryString(params)}`;
}

export function isIOSDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

export function buildUpiAppDeepLink(
  app: UpiAppId,
  params: {
    upiId: string;
    merchantName: string;
    orderId: string;
    amount: number;
  }
): string {
  const upiId = params.upiId.trim();
  const merchantName = params.merchantName.trim() || "Merchant";
  const amountStr = Math.max(1, params.amount).toFixed(2);
  const query = buildUpiQueryString(params);
  const ios = isIOSDevice();

  switch (app) {
    case "gpay":
      return `tez://upi/pay?${query}`;

    case "phonepe": {
      if (ios) {
        return `phonepe://pay?${query}`;
      }
      const payload = {
        p2pPaymentCheckoutParams: {
          checkoutType: "COLLECT",
          initialAmount: Math.round(Math.max(1, params.amount) * 100),
          note: {
            type: "text",
            message: `Paying ${merchantName} (${params.orderId})`,
          },
          supportedInstruments: -1,
        },
        contact: {
          type: "EXTERNAL_MERCHANT",
          name: merchantName,
          vpa: upiId,
        },
      };
      const base64 = encodeUtf8Base64(JSON.stringify(payload));
      return `phonepe://native?data=${encodeURIComponent(base64)}&id=p2ppayment`;
    }

    case "paytm": {
      if (ios) {
        return `paytmmp://pay?${query}`;
      }
      const paytmParams = new URLSearchParams({
        pa: upiId,
        pn: merchantName,
        am: amountStr,
        tr: params.orderId,
        mc: "8999",
        cu: "INR",
        tn: `Order ${params.orderId}`,
        featuretype: "money_transfer",
      });
      return `paytmmp://cash_wallet?${paytmParams.toString()}`;
    }

    case "all_upi":
    default:
      return ios ? `phonepe://pay?${query}` : `upi://pay?${query}`;
  }
}
