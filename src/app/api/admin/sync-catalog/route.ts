import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { initialProducts } from "@/data/mockProducts";
import { DEFAULT_STORE_CONFIG } from "@/data/defaultConfig";
import {
  getStoreConfigServer,
  saveLocalProducts,
  saveStoreConfigServer,
} from "@/lib/serverStore";
import { getSupabaseAdmin } from "@/lib/supabase";

/**
 * Admin-only endpoint to replace legacy placeholder rows and seed the 30-product
 * reference storefront catalog + categories into Supabase / local fallback store.
 */
export async function POST() {
  try {
    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      return NextResponse.json(
        { success: false, error: "Admin authentication required" },
        { status: 401 }
      );
    }

    const { config: currentConfig } = await getStoreConfigServer();
    const nextConfig = {
      ...currentConfig,
      storeName: DEFAULT_STORE_CONFIG.storeName,
      storeSubtitle: DEFAULT_STORE_CONFIG.storeSubtitle,
      saleBanner: DEFAULT_STORE_CONFIG.saleBanner,
      categories: DEFAULT_STORE_CONFIG.categories,
    };

    const supabase = getSupabaseAdmin();
    if (supabase) {
      await supabase.from("products").delete().like("id", "win-%");
      await supabase.from("products").delete().like("id", "msh-%");

      const seedRows = initialProducts.map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        subcategory: p.subcategory,
        price: p.price,
        mrp: p.mrp,
        discount: p.discount,
        rating: p.rating,
        rating_count: p.ratingCount,
        review_count: p.reviewCount,
        delivery_fee: p.deliveryFee,
        delivery_days: p.deliveryDays,
        sizes: p.sizes,
        images: p.images,
        description: p.description,
        fabric: p.fabric,
        pattern: p.pattern,
        color: p.color,
        seller: p.seller,
        in_stock: p.inStock,
        is_best_seller: Boolean(p.isBestSeller),
      }));

      for (let i = 0; i < seedRows.length; i += 100) {
        const chunk = seedRows.slice(i, i + 100);
        const { error } = await supabase
          .from("products")
          .upsert(chunk, { onConflict: "id" });

        if (error) {
          return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
          );
        }
      }
    }

    saveLocalProducts([...initialProducts]);
    await saveStoreConfigServer(nextConfig);

    return NextResponse.json({
      success: true,
      count: initialProducts.length,
    });
  } catch (error) {
    console.error("POST /api/admin/sync-catalog error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to sync catalog" },
      { status: 500 }
    );
  }
}
