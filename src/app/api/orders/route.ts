import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import {
  calculateCouponDiscount,
  calculateDeliveryFee,
  getLocalProducts,
  getStoreConfigServer,
} from "@/lib/serverStore";
import { getSupabaseAdmin, mapDbOrderToApp } from "@/lib/supabase";
import { calculateB2G1Offer, cartItemKey } from "@/lib/b2g1";
import { CartItem, DeliveryAddress, Order } from "@/types";

const ALLOWED_ORDER_STATUSES = new Set<Order["status"]>([
  "Ordered",
  "Shipped",
  "Near Delivery Hub",
  "Out for Delivery",
  "Delivered",
]);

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
      couponCode,
      paytmTransactionId,
    } = body as {
      items: CartItem[];
      address: DeliveryAddress;
      paymentMethod: "paytm" | "cod";
      couponCode?: string | null;
      paytmTransactionId?: string;
    };

    if (!items || items.length === 0 || !address) {
      return NextResponse.json(
        { success: false, error: "Items and delivery address are required" },
        { status: 400 }
      );
    }

    const { config } = await getStoreConfigServer();

    if (paymentMethod === "cod" && !config.checkout.enableCod) {
      return NextResponse.json(
        { success: false, error: "Cash on Delivery is currently disabled" },
        { status: 400 }
      );
    }
    if (paymentMethod === "paytm" && !config.checkout.enablePaytm) {
      return NextResponse.json(
        { success: false, error: "Paytm payment is currently disabled" },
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
    const totalAmount = Math.max(0, subtotal - serverCouponDiscount + deliveryFee);
    const discountAmount = Math.max(0, totalMrp - (subtotal - serverCouponDiscount));

    const orderId = "MSH-" + Math.floor(100000 + Math.random() * 900000);
    const today = new Date();
    const deliveryDateObj = new Date();
    deliveryDateObj.setDate(
      today.getDate() + Math.max(1, config.checkout.defaultDeliveryDays || 3)
    );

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
      deliveryFee,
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

const ALLOWED_PAYMENT_STATUSES = new Set<Order["paymentStatus"]>([
  "PENDING",
  "PAID",
  "FAILED",
  "COD",
]);

export async function PATCH(req: Request) {
  try {
    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      return NextResponse.json(
        { success: false, error: "Admin authentication required" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { orderId, status, paymentStatus, paytmTransactionId } = body as {
      orderId: string;
      status?: Order["status"];
      paymentStatus?: Order["paymentStatus"];
      paytmTransactionId?: string;
    };

    if (!orderId) {
      return NextResponse.json(
        { success: false, error: "orderId is required" },
        { status: 400 }
      );
    }

    const updateFields: Record<string, unknown> = {};
    if (status !== undefined) {
      if (!ALLOWED_ORDER_STATUSES.has(status)) {
        return NextResponse.json(
          { success: false, error: "Invalid order status" },
          { status: 400 }
        );
      }
      updateFields.status = status;
    }

    if (paymentStatus !== undefined) {
      if (!ALLOWED_PAYMENT_STATUSES.has(paymentStatus)) {
        return NextResponse.json(
          { success: false, error: "Invalid paymentStatus" },
          { status: 400 }
        );
      }
      updateFields.payment_status = paymentStatus;
    }

    if (paytmTransactionId !== undefined) {
      updateFields.paytm_transaction_id = paytmTransactionId;
    }

    if (Object.keys(updateFields).length === 0) {
      return NextResponse.json(
        { success: false, error: "Nothing to update" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { error } = await supabase
        .from("orders")
        .update(updateFields)
        .eq("id", orderId);
      if (error) {
        return NextResponse.json(
          { success: false, error: error.message },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      orderId,
      status,
      paymentStatus,
    });
  } catch (error) {
    console.error("PATCH /api/orders error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update order status" },
      { status: 500 }
    );
  }
}
