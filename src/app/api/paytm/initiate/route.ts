import { NextResponse } from "next/server";
import PaytmChecksum from "paytmchecksum";
import { getPaytmConfigAsync } from "@/lib/paytm";
import {
  calculateCouponDiscount,
  calculateDeliveryFee,
  getLocalProducts,
  getStoreConfigServer,
} from "@/lib/serverStore";
import { getSupabaseAdmin } from "@/lib/supabase";
import { calculateB2G1Offer, cartItemKey } from "@/lib/b2g1";
import { CartItem, DeliveryAddress } from "@/types";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      items,
      address,
      couponCode,
      customerId,
      orderId: requestedOrderId,
    } = body as {
      items: CartItem[];
      address: DeliveryAddress;
      couponCode?: string | null;
      customerId?: string;
      orderId?: string;
    };

    if (!items || items.length === 0 || !address) {
      return NextResponse.json(
        { success: false, error: "Cart items and delivery address are required" },
        { status: 400 }
      );
    }

    const { config } = await getStoreConfigServer();
    if (!config.checkout.enablePaytm && !config.checkout.paytmMerchantUpiId?.trim()) {
      return NextResponse.json(
        { success: false, error: "Paytm UPI checkout is disabled in store settings" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const localProducts = getLocalProducts();

    let totalMrp = 0;
    const pricedItems: { key: string; unitPrice: number; quantity: number }[] = [];

    for (const item of items) {
      let unitPrice = item.product.price;
      let unitMrp = item.product.mrp;

      if (supabase) {
        const { data: dbProd } = await supabase
          .from("products")
          .select("price, mrp")
          .eq("id", item.product.id)
          .single();
        if (dbProd) {
          unitPrice = Number(dbProd.price);
          unitMrp = Number(dbProd.mrp);
        }
      } else {
        const localProd = localProducts.find((p) => p.id === item.product.id);
        if (localProd) {
          unitPrice = localProd.price;
          unitMrp = localProd.mrp;
        }
      }

      totalMrp += unitMrp * item.quantity;
      pricedItems.push({
        key: cartItemKey(item),
        unitPrice,
        quantity: item.quantity,
      });
    }

    const subtotal = calculateB2G1Offer(pricedItems).effectiveSubtotal;

    if (
      config.checkout.minOrderAmount > 0 &&
      subtotal < config.checkout.minOrderAmount
    ) {
      return NextResponse.json(
        {
          success: false,
          error: `Minimum order amount is ₹${config.checkout.minOrderAmount}`,
        },
        { status: 400 }
      );
    }

    const { discount: serverCouponDiscount } = calculateCouponDiscount(
      couponCode,
      subtotal,
      config.coupons
    );
    const deliveryFee = calculateDeliveryFee(subtotal, config);
    const amount = Math.max(1, subtotal - serverCouponDiscount + deliveryFee);
    const discountAmount = Math.max(0, totalMrp - (subtotal - serverCouponDiscount));
    const orderId =
      typeof requestedOrderId === "string" &&
      /^MSH-[A-Za-z0-9_-]{4,24}$/.test(requestedOrderId.trim())
        ? requestedOrderId.trim()
        : "MSH-" + Math.floor(100000 + Math.random() * 900000);

    const today = new Date();
    const deliveryDateObj = new Date();
    deliveryDateObj.setDate(
      today.getDate() + Math.max(1, config.checkout.defaultDeliveryDays || 3)
    );

    if (supabase) {
      await supabase.from("orders").insert({
        id: orderId,
        items,
        address,
        payment_method: "paytm",
        payment_status: "PENDING",
        total_amount: amount,
        discount_amount: discountAmount,
        delivery_fee: deliveryFee,
        order_date: today.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
        estimated_delivery_date: deliveryDateObj.toLocaleDateString("en-IN", {
          weekday: "short",
          day: "numeric",
          month: "short",
        }),
        status: "Ordered",
      });
    }

    const paytm = await getPaytmConfigAsync();
    const origin =
      process.env.NEXT_PUBLIC_BASE_URL ||
      req.headers.get("origin") ||
      "http://localhost:3000";

    if (!paytm.isConfigured) {
      return NextResponse.json({
        success: true,
        sandboxMode: true,
        orderId,
        amount,
        deliveryFee,
        mid: paytm.mid,
        host: paytm.host,
        txnToken: "SANDBOX_TOKEN_" + orderId,
        message:
          "Paytm sandbox mode active (configure PAYTM_MID & PAYTM_MERCHANT_KEY in env for live gateway)",
      });
    }

    const paytmParams = {
      body: {
        requestType: "Payment",
        mid: paytm.mid,
        websiteName: paytm.website,
        orderId,
        callbackUrl: `${origin}/api/paytm/callback`,
        txnAmount: {
          value: amount.toFixed(2),
          currency: "INR",
        },
        userInfo: {
          custId: customerId || `CUST_${address.phone || "001"}`,
        },
      },
    };

    const checksum = await PaytmChecksum.generateSignature(
      JSON.stringify(paytmParams.body),
      paytm.merchantKey
    );

    const response = await fetch(
      `${paytm.host}/theia/api/v1/initiateTransaction?mid=${paytm.mid}&orderId=${orderId}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...paytmParams,
          head: { signature: checksum },
        }),
      }
    );

    const paytmResult = await response.json();
    const txnToken = paytmResult?.body?.txnToken;

    if (!txnToken) {
      return NextResponse.json(
        {
          success: false,
          error:
            paytmResult?.body?.resultInfo?.resultMsg ||
            "Failed to generate Paytm txnToken",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      sandboxMode: false,
      orderId,
      amount,
      deliveryFee,
      mid: paytm.mid,
      host: paytm.host,
      txnToken,
    });
  } catch (error) {
    console.error("POST /api/paytm/initiate error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to initiate Paytm payment" },
      { status: 500 }
    );
  }
}
