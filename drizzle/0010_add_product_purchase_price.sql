ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "purchase_price_cents" integer DEFAULT 0 NOT NULL;
