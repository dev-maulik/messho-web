import { NextResponse } from "next/server";
import { getSupabaseAdmin, mapDbOrderToApp } from "@/lib/supabase";
import { initialProducts } from "@/data/mockProducts";
import { CartItem, DeliveryAddress, Order } from "@/types";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const idsParam = searchParams.get("ids");
    const supabase = getSupabaseAdmin();

    if (!supabase) {
      return NextResponse.json({
        success: true,
        source: "fallback",
        orders: [],
      });
    }

    if (id) {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("id", id)
        .single();
      if (error || !data) {
        return NextResponse.json({ success: true, order: null });
      }
      return NextResponse.json({
        success: true,
        order: mapDbOrderToApp(data),
      });
    }

    // If ?ids=MSH-1,MSH-2 is passed, return only those orders (for customer's My Orders)
    if (idsParam !== null) {
      const ids = idsParam
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (ids.length === 0) {
        return NextResponse.json({
          success: true,
          source: "supabase",
          orders: [],
        });
      }
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .in("id", ids)
        .order("created_at", { ascending: false });
      if (error) {
        return NextResponse.json(
          { success: false, error: error.message },
          { status: 500 }
        );
      }
      return NextResponse.json({
        success: true,
        source: "supabase",
        orders: (data || []).map(mapDbOrderToApp),
      });
    }

    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      source: "supabase",
      orders: (data || []).map(mapDbOrderToApp),
    });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      items,
      address,
      paymentMethod = "cod",
      couponDiscount = 0,
      paytmTransactionId,
    } = body as {
      items: CartItem[];
      address: DeliveryAddress;
      paymentMethod: "paytm" | "cod";
      couponDiscount?: number;
      paytmTransactionId?: string;
    };

    if (!items || items.length === 0 || !address) {
      return NextResponse.json(
        { success: false, error: "Items and delivery address are required" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();

    // Calculate authoritative totals on the backend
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

    const totalAmount = Math.max(0, subtotal - Number(couponDiscount || 0));
    const discountAmount = Math.max(0, totalMrp - totalAmount);

    const orderId = "MSH-" + Math.floor(100000 + Math.random() * 900000);
    const today = new Date();
    const deliveryDateObj = new Date();
    deliveryDateObj.setDate(today.getDate() + 3);

    const newOrder: Order = {
      id: orderId,
      items,
      address,
      paymentMethod,
      paymentStatus: paymentMethod === "paytm" ? "PAID" : "COD",
      paytmTransactionId:
        paytmTransactionId ||
        (paymentMethod === "paytm" ? "PTM_" + Date.now() : undefined),
      totalAmount,
      discountAmount,
      deliveryFee: 0,
      orderDate: today.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      estimatedDeliveryDate: deliveryDateObj.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
      }),
      status: "Ordered",
    };

    if (supabase) {
      const { error } = await supabase.from("orders").insert({
        id: newOrder.id,
        items: newOrder.items,
        address: newOrder.address,
        payment_method: newOrder.paymentMethod,
        payment_status: newOrder.paymentStatus,
        paytm_transaction_id: newOrder.paytmTransactionId || null,
        total_amount: newOrder.totalAmount,
        discount_amount: newOrder.discountAmount,
        delivery_fee: newOrder.deliveryFee,
        order_date: newOrder.orderDate,
        estimated_delivery_date: newOrder.estimatedDeliveryDate,
        status: newOrder.status,
      });

      if (error) {
        return NextResponse.json(
          { success: false, error: error.message },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ success: true, order: newOrder });
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create order" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { orderId, status } = body as {
      orderId: string;
      status: Order["status"];
    };

    if (!orderId || !status) {
      return NextResponse.json(
        { success: false, error: "orderId and status are required" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { error } = await supabase
        .from("orders")
        .update({ status })
        .eq("id", orderId);
      if (error) {
        return NextResponse.json(
          { success: false, error: error.message },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ success: true, orderId, status });
  } catch (error) {
    console.error("PATCH /api/orders error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update order status" },
      { status: 500 }
    );
  }
}
