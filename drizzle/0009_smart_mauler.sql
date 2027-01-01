CREATE TYPE "public"."product_condition" AS ENUM('new', 'uk_used');--> statement-breakpoint
ALTER TABLE "product" ADD COLUMN "condition" "product_condition" DEFAULT 'new' NOT NULL;