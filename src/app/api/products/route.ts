import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import {
  getAllProductsServer,
  getLocalProducts,
  getStoreConfigServer,
  saveLocalProducts,
} from "@/lib/serverStore";
import { getSupabaseAdmin, mapDbProductToApp } from "@/lib/supabase";
import { Product } from "@/types";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");

    const { products: allProducts, source } = await getAllProductsServer();
    let products = allProducts;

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
          p.subcategory.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q)
      );
    }

    return NextResponse.json({
      success: true,
      source,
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
    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      return NextResponse.json(
        { success: false, error: "Admin authentication required" },
        { status: 401 }
      );
    }

    const body = (await req.json()) as Partial<Product>;
    if (!body.name?.trim() || !body.price) {
      return NextResponse.json(
        { success: false, error: "Product name and price are required" },
        { status: 400 }
      );
    }

    const { config } = await getStoreConfigServer();
    const price = Math.max(1, Number(body.price));
    const mrp = Math.max(price, Number(body.mrp) || price * 2);
    const discount = Math.max(0, Math.round(((mrp - price) / mrp) * 100));

    const newProduct: Product = {
      id: body.id?.trim() || "win-" + Date.now(),
      name: body.name.trim(),
      category: body.category || config.categories[0]?.name || "Jackets & Coats",
      subcategory: body.subcategory || "Winter Wear",
      price,
      mrp,
      discount,
      rating: Number(body.rating) || 4.5,
      ratingCount: Number(body.ratingCount) || 1,
      reviewCount: Number(body.reviewCount) || 1,
      deliveryFee:
        body.deliveryFee !== undefined
          ? Math.max(0, Number(body.deliveryFee))
          : config.checkout.defaultDeliveryFee,
      deliveryDays:
        body.deliveryDays !== undefined
          ? Math.max(1, Number(body.deliveryDays))
          : config.checkout.defaultDeliveryDays,
      sizes:
        Array.isArray(body.sizes) && body.sizes.length > 0
          ? body.sizes
          : ["Free Size"],
      images:
        Array.isArray(body.images) && body.images.filter(Boolean).length > 0
          ? body.images.filter(Boolean)
          : ["https://images.unsplash.com/photo-1544923246-77307dd654cb?w=800"],
      description:
        body.description?.trim() ||
        "Cozy winter essential directly from manufacturer.",
      fabric: body.fabric?.trim() || "Cotton Fleece",
      pattern: body.pattern?.trim() || "Solid",
      color: body.color?.trim() || "Black",
      seller: body.seller || config.defaultSeller,
      inStock: body.inStock ?? true,
      isBestSeller: body.isBestSeller ?? false,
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
        is_best_seller: Boolean(newProduct.isBestSeller),
      });

      if (error) {
        return NextResponse.json(
          { success: false, error: error.message },
          { status: 500 }
        );
      }
    } else {
      const current = getLocalProducts();
      saveLocalProducts([newProduct, ...current]);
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

export async function PATCH(req: Request) {
  try {
    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      return NextResponse.json(
        { success: false, error: "Admin authentication required" },
        { status: 401 }
      );
    }

    const body = (await req.json()) as Partial<Product> & { id?: string };
    const id = body.id?.trim();
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Product id is required" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { data: existingRow, error: fetchError } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .single();

      if (fetchError || !existingRow) {
        return NextResponse.json(
          { success: false, error: "Product not found" },
          { status: 404 }
        );
      }

      const existing = mapDbProductToApp(existingRow);
      const price =
        body.price !== undefined ? Math.max(1, Number(body.price)) : existing.price;
      const mrp =
        body.mrp !== undefined
          ? Math.max(price, Number(body.mrp))
          : Math.max(price, existing.mrp);
      const discount = Math.max(0, Math.round(((mrp - price) / mrp) * 100));

      const updated: Product = {
        ...existing,
        ...body,
        id,
        price,
        mrp,
        discount,
        sizes:
          Array.isArray(body.sizes) && body.sizes.length > 0
            ? body.sizes
            : existing.sizes,
        images:
          Array.isArray(body.images) && body.images.filter(Boolean).length > 0
            ? body.images.filter(Boolean)
            : existing.images,
      };

      const { error } = await supabase
        .from("products")
        .update({
          name: updated.name,
          category: updated.category,
          subcategory: updated.subcategory,
          price: updated.price,
          mrp: updated.mrp,
          discount: updated.discount,
          rating: updated.rating,
          rating_count: updated.ratingCount,
          review_count: updated.reviewCount,
          delivery_fee: updated.deliveryFee,
          delivery_days: updated.deliveryDays,
          sizes: updated.sizes,
          images: updated.images,
          description: updated.description,
          fabric: updated.fabric,
          pattern: updated.pattern,
          color: updated.color,
          seller: updated.seller,
          in_stock: updated.inStock,
          is_best_seller: Boolean(updated.isBestSeller),
        })
        .eq("id", id);

      if (error) {
        return NextResponse.json(
          { success: false, error: error.message },
          { status: 500 }
        );
      }

      return NextResponse.json({ success: true, product: updated });
    }

    const current = getLocalProducts();
    const index = current.findIndex((p) => p.id === id);
    if (index === -1) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    const existing = current[index];
    const price =
      body.price !== undefined ? Math.max(1, Number(body.price)) : existing.price;
    const mrp =
      body.mrp !== undefined
        ? Math.max(price, Number(body.mrp))
        : Math.max(price, existing.mrp);
    const discount = Math.max(0, Math.round(((mrp - price) / mrp) * 100));

    const updated: Product = {
      ...existing,
      ...body,
      id,
      price,
      mrp,
      discount,
      sizes:
        Array.isArray(body.sizes) && body.sizes.length > 0
          ? body.sizes
          : existing.sizes,
      images:
        Array.isArray(body.images) && body.images.filter(Boolean).length > 0
          ? body.images.filter(Boolean)
          : existing.images,
    };

    const next = [...current];
    next[index] = updated;
    saveLocalProducts(next);

    return NextResponse.json({ success: true, product: updated });
  } catch (error) {
    console.error("PATCH /api/products error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      return NextResponse.json(
        { success: false, error: "Admin authentication required" },
        { status: 401 }
      );
    }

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
    } else {
      const current = getLocalProducts();
      saveLocalProducts(current.filter((p) => p.id !== id));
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
