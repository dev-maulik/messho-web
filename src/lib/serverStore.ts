import fs from "fs";
import path from "path";
import { DEFAULT_STORE_CONFIG } from "@/data/defaultConfig";
import { initialProducts } from "@/data/mockProducts";
import { getSupabaseAdmin, mapDbProductToApp } from "@/lib/supabase";
import { CouponConfig, PaytmGatewaySettings, Product, StoreConfig } from "@/types";

interface LocalFallbackStore {
  config: StoreConfig;
  products: Product[];
  paytmGateway?: PaytmGatewaySettings;
}

const DEFAULT_PAYTM_GATEWAY: PaytmGatewaySettings = {
  mid: "",
  merchantKey: "",
  website: "WEBSTAGING",
  environment: "TEST",
  webhookSecret: "",
};

const LOCAL_STORE_PATH = path.join(process.cwd(), ".local-store-data.json");

let memoryStore: LocalFallbackStore | null = null;

function readLocalStore(): LocalFallbackStore {
  if (memoryStore) return memoryStore;

  try {
    if (fs.existsSync(LOCAL_STORE_PATH)) {
      const raw = fs.readFileSync(LOCAL_STORE_PATH, "utf8");
      const parsed = JSON.parse(raw) as Partial<LocalFallbackStore>;
      memoryStore = {
        config: mergeConfigWithDefaults(parsed.config),
        products:
          Array.isArray(parsed.products) && parsed.products.length > 0
            ? parsed.products
            : [...initialProducts],
      };
      return memoryStore;
    }
  } catch {
    // ignore read errors on read-only environments
  }

  memoryStore = {
    config: structuredClone(DEFAULT_STORE_CONFIG),
    products: [...initialProducts],
  };
  return memoryStore;
}

function writeLocalStore(next: LocalFallbackStore): void {
  memoryStore = next;
  try {
    fs.writeFileSync(LOCAL_STORE_PATH, JSON.stringify(next, null, 2), "utf8");
  } catch {
    // ignore write errors on read-only serverless filesystems
  }
}

export function mergeConfigWithDefaults(
  partial?: Partial<StoreConfig> | null
): StoreConfig {
  if (!partial) return structuredClone(DEFAULT_STORE_CONFIG);

  return {
    storeName: partial.storeName?.trim() || DEFAULT_STORE_CONFIG.storeName,
    storeSubtitle:
      partial.storeSubtitle !== undefined
        ? partial.storeSubtitle
        : DEFAULT_STORE_CONFIG.storeSubtitle,
    saleBanner: {
      ...DEFAULT_STORE_CONFIG.saleBanner,
      ...(partial.saleBanner || {}),
    },
    checkout: {
      ...DEFAULT_STORE_CONFIG.checkout,
      ...(partial.checkout || {}),
      enabledUpiApps: {
        ...DEFAULT_STORE_CONFIG.checkout.enabledUpiApps,
        ...(partial.checkout?.enabledUpiApps || {}),
      },
    },
    defaultSeller: {
      ...DEFAULT_STORE_CONFIG.defaultSeller,
      ...(partial.defaultSeller || {}),
    },
    categories: Array.isArray(partial.categories)
      ? partial.categories
      : structuredClone(DEFAULT_STORE_CONFIG.categories),
    coupons: Array.isArray(partial.coupons)
      ? partial.coupons
      : structuredClone(DEFAULT_STORE_CONFIG.coupons),
    updatedAt: partial.updatedAt,
  };
}

export async function getStoreConfigServer(): Promise<{
  config: StoreConfig;
  source: "supabase" | "local";
}> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("store_settings")
        .select("value")
        .eq("key", "main")
        .single();

      if (!error && data?.value) {
        return {
          config: mergeConfigWithDefaults(data.value as Partial<StoreConfig>),
          source: "supabase",
        };
      }

      // Auto-seed defaults on first read if table exists
      await supabase.from("store_settings").upsert(
        {
          key: "main",
          value: DEFAULT_STORE_CONFIG,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );
      return {
        config: structuredClone(DEFAULT_STORE_CONFIG),
        source: "supabase",
      };
    } catch {
      // fall through to local store if store_settings table hasn't been created yet
    }
  }

  return {
    config: readLocalStore().config,
    source: "local",
  };
}

export async function saveStoreConfigServer(
  nextConfig: StoreConfig
): Promise<{ config: StoreConfig; source: "supabase" | "local"; warning?: string }> {
  const normalized = mergeConfigWithDefaults({
    ...nextConfig,
    updatedAt: new Date().toISOString(),
  });

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { error } = await supabase.from("store_settings").upsert(
      {
        key: "main",
        value: normalized,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );

    if (!error) {
      return { config: normalized, source: "supabase" };
    }

    // Save locally as fallback while warning caller to run schema.sql
    const current = readLocalStore();
    writeLocalStore({ ...current, config: normalized });
    return {
      config: normalized,
      source: "local",
      warning: `Saved locally because Supabase store_settings returned: ${error.message}`,
    };
  }

  const current = readLocalStore();
  writeLocalStore({ ...current, config: normalized });
  return { config: normalized, source: "local" };
}

function normalizePaytmGateway(
  partial?: Partial<PaytmGatewaySettings> | null
): PaytmGatewaySettings {
  return {
    mid: typeof partial?.mid === "string" ? partial.mid.trim() : "",
    merchantKey:
      typeof partial?.merchantKey === "string" ? partial.merchantKey.trim() : "",
    website:
      typeof partial?.website === "string" && partial.website.trim()
        ? partial.website.trim()
        : DEFAULT_PAYTM_GATEWAY.website,
    environment: partial?.environment === "PROD" ? "PROD" : "TEST",
    webhookSecret:
      typeof partial?.webhookSecret === "string"
        ? partial.webhookSecret.trim()
        : "",
  };
}

export async function getPaytmGatewaySettingsServer(): Promise<{
  settings: PaytmGatewaySettings;
  source: "supabase" | "local";
}> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("store_settings")
        .select("value")
        .eq("key", "paytm_gateway")
        .single();

      if (!error && data?.value) {
        return {
          settings: normalizePaytmGateway(
            data.value as Partial<PaytmGatewaySettings>
          ),
          source: "supabase",
        };
      }
    } catch {
      // fall through to local fallback
    }
  }

  return {
    settings: normalizePaytmGateway(readLocalStore().paytmGateway),
    source: "local",
  };
}

export async function savePaytmGatewaySettingsServer(
  nextSettings: Partial<PaytmGatewaySettings>
): Promise<{
  settings: PaytmGatewaySettings;
  source: "supabase" | "local";
  warning?: string;
}> {
  const normalized = normalizePaytmGateway(nextSettings);

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { error } = await supabase.from("store_settings").upsert(
      {
        key: "paytm_gateway",
        value: normalized,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );

    if (!error) {
      return { settings: normalized, source: "supabase" };
    }

    const current = readLocalStore();
    writeLocalStore({ ...current, paytmGateway: normalized });
    return {
      settings: normalized,
      source: "local",
      warning: `Saved Paytm credentials locally because Supabase store_settings returned: ${error.message}`,
    };
  }

  const current = readLocalStore();
  writeLocalStore({ ...current, paytmGateway: normalized });
  return { settings: normalized, source: "local" };
}

export function getLocalProducts(): Product[] {
  return readLocalStore().products;
}

export function saveLocalProducts(products: Product[]): void {
  const current = readLocalStore();
  writeLocalStore({ ...current, products });
}

export async function getAllProductsServer(): Promise<{
  products: Product[];
  source: "supabase" | "local";
}> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      if (data.length === 0) {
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
        return { products: initialProducts, source: "supabase" };
      }
      return { products: data.map(mapDbProductToApp), source: "supabase" };
    }
  }

  return { products: getLocalProducts(), source: "local" };
}

export function calculateCouponDiscount(
  couponCode: string | null | undefined,
  subtotal: number,
  coupons: CouponConfig[]
): { discount: number; appliedCoupon: CouponConfig | null } {
  if (!couponCode) return { discount: 0, appliedCoupon: null };
  const code = couponCode.trim().toUpperCase();
  const match = coupons.find((c) => c.isActive && c.code.toUpperCase() === code);
  if (!match) return { discount: 0, appliedCoupon: null };
  if (subtotal < (match.minOrderAmount || 0)) {
    return { discount: 0, appliedCoupon: null };
  }

  let discount = 0;
  if (match.discountType === "percent") {
    discount = Math.round((subtotal * match.value) / 100);
    if (match.maxDiscount && match.maxDiscount > 0) {
      discount = Math.min(discount, match.maxDiscount);
    }
  } else {
    discount = match.value;
  }

  return {
    discount: Math.max(0, Math.min(discount, subtotal)),
    appliedCoupon: match,
  };
}

export function calculateDeliveryFee(
  subtotal: number,
  config: StoreConfig
): number {
  const fee = Number(config.checkout.defaultDeliveryFee || 0);
  if (fee <= 0) return 0;
  const freeAbove = Number(config.checkout.freeDeliveryAbove || 0);
  if (freeAbove > 0 && subtotal >= freeAbove) return 0;
  return fee;
}
