import { NextResponse } from "next/server";
import PaytmChecksum from "paytmchecksum";
import { getPaytmConfigAsync } from "@/lib/paytm";
import { getSupabaseAdmin, mapDbOrderToApp } from "@/lib/supabase";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get("orderId")?.trim() || "";
    if (!orderId) {
      return NextResponse.json(
        { success: false, error: "orderId is required" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    let paymentStatus: "PENDING" | "PAID" | "FAILED" | "COD" = "PENDING";
    let paytmTransactionId: string | undefined;
    let failureReason: string | undefined;
    let order = null;

    if (supabase) {
      const { data } = await supabase
        .from("orders")
        .select("*")
        .eq("id", orderId)
        .single();

      if (data) {
        const mapped = mapDbOrderToApp(data);
        order = mapped;
        paymentStatus = mapped.paymentStatus;
        paytmTransactionId = mapped.paytmTransactionId;
      }
    }

    // If still PENDING and Paytm PG credentials are configured, query Paytm Transaction Status API
    const paytm = await getPaytmConfigAsync();
    if (paymentStatus === "PENDING" && paytm.isConfigured) {
      try {
        const statusBody = { mid: paytm.mid, orderId };
        const signature = await PaytmChecksum.generateSignature(
          JSON.stringify(statusBody),
          paytm.merchantKey
        );
        const res = await fetch(`${paytm.host}/v3/order/status`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            body: statusBody,
            head: { signature },
          }),
        });
        const result = await res.json();
        const txnStatus = result?.body?.resultInfo?.resultStatus;
        const resultMsg = result?.body?.resultInfo?.resultMsg
          ? String(result.body.resultInfo.resultMsg)
          : undefined;
        const txnId = result?.body?.txnId ? String(result.body.txnId) : undefined;

        if (txnStatus === "TXN_SUCCESS") {
          paymentStatus = "PAID";
          paytmTransactionId = txnId || paytmTransactionId;
        } else if (txnStatus === "TXN_FAILURE") {
          paymentStatus = "FAILED";
          paytmTransactionId = txnId || paytmTransactionId;
          failureReason = resultMsg || "Payment was declined by bank or UPI app.";
        }

        if (supabase && (paymentStatus === "PAID" || paymentStatus === "FAILED")) {
          const { data: updatedRow } = await supabase
            .from("orders")
            .update({
              payment_status: paymentStatus,
              paytm_transaction_id: paytmTransactionId || null,
            })
            .eq("id", orderId)
            .select("*")
            .single();
          if (updatedRow) {
            order = mapDbOrderToApp(updatedRow);
          }
        }
      } catch {
        // Keep current status on transient Paytm API failure
      }
    }

    return NextResponse.json({
      success: true,
      orderId,
      paymentStatus,
      paytmTransactionId,
      failureReason,
      order,
    });
  } catch (error) {
    console.error("GET /api/paytm/status error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to check payment status" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      orderId?: string;
      status?: "FAILED" | "PENDING";
    };
    const orderId = body?.orderId?.trim();
    const nextStatus = body?.status;

    if (!orderId || (nextStatus !== "FAILED" && nextStatus !== "PENDING")) {
      return NextResponse.json(
        { success: false, error: "Valid orderId and status (FAILED or PENDING) required" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    if (supabase) {
      // Only mark PENDING orders as FAILED on timeout; never overwrite PAID orders
      await supabase
        .from("orders")
        .update({ payment_status: nextStatus })
        .eq("id", orderId)
        .eq("payment_status", "PENDING");
    }

    return NextResponse.json({ success: true, orderId, paymentStatus: nextStatus });
  } catch (error) {
    console.error("POST /api/paytm/status error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update payment status" },
      { status: 500 }
    );
  }
}
