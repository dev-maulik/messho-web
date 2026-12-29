import { NextResponse } from "next/server";
import PaytmChecksum from "paytmchecksum";
import { getPaytmConfig } from "@/lib/paytm";
import { getSupabaseAdmin } from "@/lib/supabase";
import { initialProducts } from "@/data/mockProducts";
import { CartItem, DeliveryAddress } from "@/types";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      items,
      address,
      couponDiscount = 0,
      customerId,
    } = body as {
      items: CartItem[];
      address: DeliveryAddress;
      couponDiscount?: number;
      customerId?: string;
    };

    if (!items || items.length === 0 || !address) {
      return NextResponse.json(
        { success: false, error: "Cart items and delivery address are required" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();

    // Calculate authoritative total price on backend from Supabase (or fallback)
    let totalMrp = 0;
    let subtotal = 0;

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
        const localProd = initialProducts.find((p) => p.id === item.product.id);
        if (localProd) {
          unitPrice = localProd.price;
          unitMrp = localProd.mrp;
        }
      }

      totalMrp += unitMrp * item.quantity;
      subtotal += unitPrice * item.quantity;
    }

    const amount = Math.max(1, subtotal - Number(couponDiscount || 0));
    const discountAmount = Math.max(0, totalMrp - amount);
    const orderId = "MSH-" + Math.floor(100000 + Math.random() * 900000);

    const today = new Date();
    const deliveryDateObj = new Date();
    deliveryDateObj.setDate(today.getDate() + 3);

    // Save PENDING order to Supabase before initiating Paytm
    if (supabase) {
      await supabase.from("orders").insert({
        id: orderId,
        items,
        address,
        payment_method: "paytm",
        payment_status: "PENDING",
        total_amount: amount,
        discount_amount: discountAmount,
        delivery_fee: 0,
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

    const paytm = getPaytmConfig();
    const origin =
      process.env.NEXT_PUBLIC_BASE_URL ||
      req.headers.get("origin") ||
      "http://localhost:3000";

    // If real Paytm MID & Merchant Key are not configured yet, return sandbox mode
    if (!paytm.isConfigured) {
      return NextResponse.json({
        success: true,
        sandboxMode: true,
        orderId,
        amount,
        mid: paytm.mid,
        host: paytm.host,
        txnToken: "SANDBOX_TOKEN_" + orderId,
        message: "Paytm sandbox mode active (configure PAYTM_MID & PAYTM_MERCHANT_KEY in env for live gateway)",
      });
    }

    // Real Paytm Initiate Transaction API with Checksum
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
