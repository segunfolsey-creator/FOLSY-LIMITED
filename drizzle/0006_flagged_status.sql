ALTER TYPE "public"."order_status" ADD VALUE 'flagged';--> statement-breakpoint
ALTER TABLE "order" ADD COLUMN "ip" text;--> statement-breakpoint
ALTER TABLE "order" ADD COLUMN "fraud_score" integer;