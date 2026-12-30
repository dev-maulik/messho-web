-- ============================================================================
-- Meesho Winter Collection - Supabase Database Schema
-- Run this SQL inside Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Products Table
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  subcategory TEXT NOT NULL DEFAULT 'Winter Wear',
  price INTEGER NOT NULL,
  mrp INTEGER NOT NULL,
  discount INTEGER NOT NULL DEFAULT 0,
  rating NUMERIC(2,1) NOT NULL DEFAULT 4.5,
  rating_count INTEGER NOT NULL DEFAULT 1,
  review_count INTEGER NOT NULL DEFAULT 1,
  delivery_fee INTEGER NOT NULL DEFAULT 0,
  delivery_days INTEGER NOT NULL DEFAULT 3,
  sizes JSONB NOT NULL DEFAULT '["Free Size"]'::jsonb,
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  description TEXT NOT NULL DEFAULT '',
  fabric TEXT NOT NULL DEFAULT 'Cotton',
  pattern TEXT NOT NULL DEFAULT 'Solid',
  color TEXT NOT NULL DEFAULT 'Multicolor',
  seller JSONB NOT NULL DEFAULT '{"name":"Meesho Supplier","rating":4.5,"followerCount":100,"productCount":10}'::jsonb,
  in_stock BOOLEAN NOT NULL DEFAULT true,
  is_best_seller BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Orders Table
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  items JSONB NOT NULL,
  address JSONB NOT NULL,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('paytm', 'cod')),
  payment_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (payment_status IN ('PENDING', 'PAID', 'FAILED', 'COD')),
  paytm_transaction_id TEXT,
  total_amount INTEGER NOT NULL,
  discount_amount INTEGER NOT NULL DEFAULT 0,
  delivery_fee INTEGER NOT NULL DEFAULT 0,
  order_date TEXT NOT NULL,
  estimated_delivery_date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Ordered' CHECK (status IN ('Ordered', 'Shipped', 'Near Delivery Hub', 'Out for Delivery', 'Delivered')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security (RLS) with public read for products & server-managed orders
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read products
DROP POLICY IF EXISTS "Public read products" ON products;
CREATE POLICY "Public read products" ON products
  FOR SELECT USING (true);

-- Allow insert/delete on products via API (or service role bypasses RLS)
DROP POLICY IF EXISTS "Allow all products ops" ON products;
CREATE POLICY "Allow all products ops" ON products
  FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all orders ops" ON orders;
CREATE POLICY "Allow all orders ops" ON orders
  FOR ALL USING (true) WITH CHECK (true);

-- 3. Store Settings & Dynamic Configurations Table (Categories, Coupons, Banner, Checkout)
CREATE TABLE IF NOT EXISTS store_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE store_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read store_settings" ON store_settings;
CREATE POLICY "Public read store_settings" ON store_settings
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow all store_settings ops" ON store_settings;
CREATE POLICY "Allow all store_settings ops" ON store_settings
  FOR ALL USING (true) WITH CHECK (true);

-- 4. Optional: Public Storage Bucket for Admin Product & Category Images
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;
