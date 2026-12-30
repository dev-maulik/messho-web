import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import {
  getStoreConfigServer,
  mergeConfigWithDefaults,
  saveStoreConfigServer,
} from "@/lib/serverStore";
import { StoreConfig } from "@/types";

export async function GET() {
  try {
    const { config, source } = await getStoreConfigServer();
    return NextResponse.json({
      success: true,
      source,
      config,
    });
  } catch (error) {
    console.error("GET /api/config error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load store configuration" },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      return NextResponse.json(
        { success: false, error: "Admin authentication required" },
        { status: 401 }
      );
    }

    const body = (await req.json()) as Partial<StoreConfig>;
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Invalid configuration payload" },
        { status: 400 }
      );
    }

    const existing = await getStoreConfigServer();
    const merged = mergeConfigWithDefaults({
      ...existing.config,
      ...body,
      saleBanner: {
        ...existing.config.saleBanner,
        ...(body.saleBanner || {}),
      },
      checkout: {
        ...existing.config.checkout,
        ...(body.checkout || {}),
        enabledUpiApps: {
          ...existing.config.checkout.enabledUpiApps,
          ...(body.checkout?.enabledUpiApps || {}),
        },
      },
      defaultSeller: {
        ...existing.config.defaultSeller,
        ...(body.defaultSeller || {}),
      },
      categories: Array.isArray(body.categories)
        ? body.categories
        : existing.config.categories,
      coupons: Array.isArray(body.coupons)
        ? body.coupons
        : existing.config.coupons,
    });

    const result = await saveStoreConfigServer(merged);
    return NextResponse.json({
      success: true,
      source: result.source,
      warning: result.warning,
      config: result.config,
    });
  } catch (error) {
    console.error("PUT /api/config error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to save store configuration" },
      { status: 500 }
    );
  }
}
