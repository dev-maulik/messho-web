import { NextResponse } from "next/server";
import PaytmChecksum from "paytmchecksum";
import { getPaytmConfigAsync } from "@/lib/paytm";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get("content-type") || "";
    let params: Record<string, string> = {};

    if (contentType.includes("application/json")) {
      params = await req.json();
    } else {
      const formData = await req.formData();
      formData.forEach((value, key) => {
        params[key] = String(value);
      });
    }

    const orderId = params.ORDERID || params.orderId || "";
    const txnId = params.TXNID || params.txnId || "PTM_" + Date.now();
    const status = params.STATUS || "TXN_SUCCESS";
    const checksumHash = params.CHECKSUMHASH || "";

    const paytm = await getPaytmConfigAsync();
    let isValid = true;

    // Verify Paytm checksum signature in live/staging mode
    if (paytm.isConfigured && checksumHash) {
      const paramsToVerify = { ...params };
      delete paramsToVerify.CHECKSUMHASH;
      isValid = PaytmChecksum.verifySignature(
        paramsToVerify,
        paytm.merchantKey,
        checksumHash
      );
    }

    const paymentSuccess = isValid && status === "TXN_SUCCESS";

    const supabase = getSupabaseAdmin();
    if (supabase && orderId) {
      await supabase
        .from("orders")
        .update({
          payment_status: paymentSuccess ? "PAID" : "FAILED",
          paytm_transaction_id: txnId,
        })
        .eq("id", orderId);
    }

    // If called via JSON (e.g., sandbox modal verification)
    if (contentType.includes("application/json")) {
      return NextResponse.json({
        success: paymentSuccess,
        orderId,
        txnId,
        paymentStatus: paymentSuccess ? "PAID" : "FAILED",
      });
    }

    // Redirect browser back to Order Success page after Paytm Checkout form POST
    const origin =
      process.env.NEXT_PUBLIC_BASE_URL ||
      new URL(req.url).origin;

    if (paymentSuccess) {
      return NextResponse.redirect(
        `${origin}/order-success?id=${encodeURIComponent(orderId)}`,
        303
      );
    }

    return NextResponse.redirect(
      `${origin}/checkout?error=payment_failed&orderId=${encodeURIComponent(orderId)}`,
      303
    );
  } catch (error) {
    console.error("POST /api/paytm/callback error:", error);
    return NextResponse.json(
      { success: false, error: "Paytm callback verification failed" },
      { status: 500 }
    );
  }
}
