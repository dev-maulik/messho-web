import { NextResponse } from "next/server";
import { initialProducts } from "@/data/mockProducts";
import { getSupabaseAdmin, mapDbProductToApp } from "@/lib/supabase";
import { Product } from "@/types";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");

    const supabase = getSupabaseAdmin();
    let products: Product[] = [];

    if (supabase) {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) {
        if (data.length === 0) {
          // Auto-seed initial 14 winter products on first run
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
          await supabase.from("products").upsert(seedRows, { onConflict: "id" });
          products = initialProducts;
        } else {
          products = data.map(mapDbProductToApp);
        }
      } else {
        products = initialProducts;
      }
    } else {
      products = initialProducts;
    }

    if (category && category !== "All") {
      products = products.filter(
        (p) => p.category.toLowerCase() === category.toLowerCase()
      );
    }

    if (search) {
      const q = search.toLowerCase();
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q)
      );
    }

    return NextResponse.json({
      success: true,
      source: supabase ? "supabase" : "fallback",
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load products" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<Product>;
    if (!body.name || !body.price) {
      return NextResponse.json(
        { success: false, error: "Product name and price are required" },
        { status: 400 }
      );
    }

    const price = Number(body.price);
    const mrp = Number(body.mrp) || price * 2;
    const discount = Math.max(0, Math.round(((mrp - price) / mrp) * 100));

    const newProduct: Product = {
      id: body.id || "win-" + Date.now(),
      name: body.name,
      category: body.category || "Jackets & Coats",
      subcategory: body.subcategory || "Winter Wear",
      price,
      mrp,
      discount,
      rating: 4.5,
      ratingCount: 1,
      reviewCount: 1,
      deliveryFee: 0,
      deliveryDays: 2,
      sizes: body.sizes?.length ? body.sizes : ["Free Size"],
      images: body.images?.length
        ? body.images
        : ["https://images.unsplash.com/photo-1544923246-77307dd654cb?w=800"],
      description: body.description || "Cozy winter essential directly from manufacturer.",
      fabric: body.fabric || "Cotton Fleece",
      pattern: body.pattern || "Solid",
      color: body.color || "Black",
      seller: body.seller || {
        name: "My Supplier Store",
        rating: 4.9,
        followerCount: 250,
        productCount: 15,
      },
      inStock: true,
      isBestSeller: true,
    };

    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { error } = await supabase.from("products").insert({
        id: newProduct.id,
        name: newProduct.name,
        category: newProduct.category,
        subcategory: newProduct.subcategory,
        price: newProduct.price,
        mrp: newProduct.mrp,
        discount: newProduct.discount,
        rating: newProduct.rating,
        rating_count: newProduct.ratingCount,
        review_count: newProduct.reviewCount,
        delivery_fee: newProduct.deliveryFee,
        delivery_days: newProduct.deliveryDays,
        sizes: newProduct.sizes,
        images: newProduct.images,
        description: newProduct.description,
        fabric: newProduct.fabric,
        pattern: newProduct.pattern,
        color: newProduct.color,
        seller: newProduct.seller,
        in_stock: newProduct.inStock,
        is_best_seller: true,
      });

      if (error) {
        return NextResponse.json(
          { success: false, error: error.message },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      product: newProduct,
    });
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create product" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Product id is required" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) {
        return NextResponse.json(
          { success: false, error: error.message },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error("DELETE /api/products error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete product" },
      { status: 500 }
    );
  }
}
