-- Full-text + typo-tolerant product search
CREATE EXTENSION IF NOT EXISTS pg_trgm;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "product_fts_idx" ON "product" USING gin (to_tsvector('english', "name" || ' ' || "brand" || ' ' || "description"));
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "product_name_trgm_idx" ON "product" USING gin ("name" gin_trgm_ops);
