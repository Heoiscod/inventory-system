-- ═══════════════════════════════════════════════════════════════
-- INVENTRA — Supabase SQL Schema
-- Run this in Supabase Dashboard > SQL Editor
-- ═══════════════════════════════════════════════════════════════

-- ── Extensions ──────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── Users Table ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name   TEXT NOT NULL,
  email       TEXT UNIQUE NOT NULL,
  password    TEXT NOT NULL,         -- BCrypt hash
  role        TEXT NOT NULL DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN')),
  active      BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Suppliers Table ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.suppliers (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  email         TEXT,
  phone         TEXT,
  website       TEXT,
  status        TEXT NOT NULL DEFAULT 'active',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Products Table ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.products (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                 TEXT NOT NULL,
  sku                  TEXT UNIQUE NOT NULL,
  category             TEXT NOT NULL,
  price                NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  quantity             INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  low_stock_threshold  INTEGER NOT NULL DEFAULT 10,
  supplier             TEXT,
  status               TEXT NOT NULL DEFAULT 'active',
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ── Orders Table ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.orders (
  id          TEXT PRIMARY KEY,
  supplier    TEXT NOT NULL,
  items       INTEGER NOT NULL DEFAULT 1,
  total       NUMERIC(10,2) NOT NULL DEFAULT 0,
  status      TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processing','shipped','delivered')),
  created_at  DATE NOT NULL DEFAULT CURRENT_DATE
);

-- ── Row Level Security ───────────────────────────────────────
-- (Enable RLS for production use)
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Policies: allow authenticated users to read; admins to write
CREATE POLICY "Authenticated can read products"
  ON public.products FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated can read suppliers"
  ON public.suppliers FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated can read orders"
  ON public.orders FOR SELECT TO authenticated USING (true);

-- ── Indexes ──────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_products_sku ON public.products(sku);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products(status);
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);

-- ── Seed Data ────────────────────────────────────────────────
INSERT INTO public.suppliers (name, email, phone, website, status) VALUES
  ('TechParts Co.', 'sales@techparts.com', '+1-555-0100', 'techparts.com', 'active'),
  ('Gadget World', 'orders@gadgetworld.com', '+1-555-0200', 'gadgetworld.com', 'active'),
  ('Office Depot', 'wholesale@officedepot.com', '+1-555-0300', 'officedepot.com', 'active')
ON CONFLICT DO NOTHING;

INSERT INTO public.products (name, sku, category, price, quantity, low_stock_threshold, supplier, status) VALUES
  ('Mechanical Keyboard', 'KB-001', 'Electronics', 129.99, 45, 10, 'TechParts Co.', 'active'),
  ('Wireless Mouse', 'MS-002', 'Electronics', 59.99, 8, 10, 'TechParts Co.', 'active'),
  ('USB-C Hub', 'HB-003', 'Electronics', 39.99, 120, 20, 'Gadget World', 'active'),
  ('Monitor Stand', 'ST-004', 'Furniture', 89.00, 0, 5, 'Office Depot', 'inactive'),
  ('Desk Lamp', 'LM-005', 'Furniture', 44.99, 62, 15, 'Office Depot', 'active'),
  ('Laptop Sleeve 15"', 'SL-006', 'Accessories', 24.99, 3, 10, 'Gadget World', 'active'),
  ('Webcam HD 1080p', 'WC-007', 'Electronics', 79.00, 25, 8, 'TechParts Co.', 'active'),
  ('Cable Organizer Kit', 'CO-008', 'Accessories', 12.99, 200, 30, 'Gadget World', 'active')
ON CONFLICT DO NOTHING;

-- Done! Your Inventra database is ready.
