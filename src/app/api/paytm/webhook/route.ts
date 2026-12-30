import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { getPaytmConfigAsync } from "@/lib/paytm";

/**
 * Webhook endpoint for Paytm Business / Android SMS-Notification forwarders (e.g. MacroDroid/Tasker).
 * Matches either explicit orderId OR recent PENDING order by exact amount / orderId inside rawText.
 */
export async function POST(req: Request) {
  try {
    const paytm = await getPaytmConfigAsync();
    const configuredSecret =
      paytm.webhookSecret || process.env.PAYTM_WEBHOOK_SECRET?.trim();
    if (configuredSecret) {
      const url = new URL(req.url);
      const providedSecret =
        req.headers.get("x-webhook-secret") ||
        url.searchParams.get("secret") ||
        "";
      if (providedSecret !== configuredSecret) {
        return NextResponse.json(
          { success: false, error: "Invalid webhook secret" },
          { status: 401 }
        );
      }
    }

    const body = (await req.json()) as {
      orderId?: string;
      status?: string;
      txnId?: string;
      utr?: string;
      amount?: number | string;
      rawText?: string;
    };

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json(
        { success: false, error: "Supabase is not configured" },
        { status: 500 }
      );
    }

    const rawText = String(body.rawText || "");
    let orderId = body.orderId?.trim() || "";
    if (!orderId && rawText) {
      const orderMatch = rawText.match(/MSH-\d{6}/i);
      if (orderMatch) orderId = orderMatch[0].toUpperCase();
    }

    const normalizedStatus =
      String(body.status || "PAID").toUpperCase() === "FAILED"
        ? "FAILED"
        : "PAID";
    const txnId =
      body.txnId?.trim() ||
      body.utr?.trim() ||
      `UPI_${Date.now()}`;

    if (orderId) {
      const { data, error } = await supabase
        .from("orders")
        .update({
          payment_status: normalizedStatus,
          paytm_transaction_id: txnId,
        })
        .eq("id", orderId)
        .select("id, payment_status, paytm_transaction_id")
        .single();

      if (error || !data) {
        return NextResponse.json(
          { success: false, error: "Order not found" },
          { status: 404 }
        );
      }

      return NextResponse.json({ success: true, order: data });
    }

    // Fallback: match latest PENDING order by exact rupee amount (within last 15 minutes)
    let amount = Number(body.amount);
    if ((!amount || Number.isNaN(amount)) && rawText) {
      const amtMatch = rawText.match(/(?:rs\.?|inr|₹)\s*([0-9]+(?:\.[0-9]{1,2})?)/i);
      if (amtMatch) amount = Math.round(Number(amtMatch[1]));
    }

    if (!amount || Number.isNaN(amount)) {
      return NextResponse.json(
        { success: false, error: "orderId or amount is required" },
        { status: 400 }
      );
    }

    const cutoffIso = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    const { data: pendingOrders } = await supabase
      .from("orders")
      .select("id")
      .eq("payment_status", "PENDING")
      .eq("total_amount", Math.round(amount))
      .gte("created_at", cutoffIso)
      .order("created_at", { ascending: false })
      .limit(1);

    const matchedOrder = pendingOrders?.[0];
    if (!matchedOrder) {
      return NextResponse.json(
        { success: false, error: "No matching recent PENDING order found" },
        { status: 404 }
      );
    }

    const { data: updated, error: updateError } = await supabase
      .from("orders")
      .update({
        payment_status: normalizedStatus,
        paytm_transaction_id: txnId,
      })
      .eq("id", matchedOrder.id)
      .select("id, payment_status, paytm_transaction_id")
      .single();

    if (updateError) {
      return NextResponse.json(
        { success: false, error: updateError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, order: updated });
  } catch (error) {
    console.error("POST /api/paytm/webhook error:", error);
    return NextResponse.json(
      { success: false, error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
