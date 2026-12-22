CREATE TYPE "public"."service_category" AS ENUM('clothing', 'general_merchandise', 'electronics', 'electricals', 'importation', 'exportation', 'contracts', 'supplies', 'vehicles', 'other');--> statement-breakpoint
CREATE TYPE "public"."sourcing_request_status" AS ENUM('pending', 'reviewing', 'quoted', 'negotiating', 'confirmed', 'completed', 'cancelled');--> statement-breakpoint
CREATE TABLE "sourcing_message" (
	"id" text PRIMARY KEY NOT NULL,
	"request_id" text NOT NULL,
	"user_id" text,
	"sender_name" text NOT NULL,
	"sender_email" text NOT NULL,
	"is_admin" boolean DEFAULT false NOT NULL,
	"message" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sourcing_quote" (
	"id" text PRIMARY KEY NOT NULL,
	"request_id" text NOT NULL,
	"quoted_price" integer NOT NULL,
	"breakdown" text,
	"terms" text,
	"delivery_timeline" text,
	"valid_until" timestamp with time zone,
	"is_accepted" boolean,
	"accepted_at" timestamp with time zone,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sourcing_request" (
	"id" text PRIMARY KEY NOT NULL,
	"request_number" text NOT NULL,
	"user_id" text,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"phone" text NOT NULL,
	"category" "service_category" NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"quantity" text,
	"budget_min" integer,
	"budget_max" integer,
	"preferred_timeline" text,
	"delivery_location" text,
	"attachments" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"status" "sourcing_request_status" DEFAULT 'pending' NOT NULL,
	"admin_notes" text,
	"access_token" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sourcing_request_request_number_unique" UNIQUE("request_number")
);
--> statement-breakpoint
ALTER TABLE "sourcing_message" ADD CONSTRAINT "sourcing_message_request_id_sourcing_request_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."sourcing_request"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sourcing_message" ADD CONSTRAINT "sourcing_message_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sourcing_quote" ADD CONSTRAINT "sourcing_quote_request_id_sourcing_request_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."sourcing_request"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sourcing_quote" ADD CONSTRAINT "sourcing_quote_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sourcing_request" ADD CONSTRAINT "sourcing_request_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "sourcing_message_request_idx" ON "sourcing_message" USING btree ("request_id","created_at");--> statement-breakpoint
CREATE INDEX "sourcing_quote_request_idx" ON "sourcing_quote" USING btree ("request_id");--> statement-breakpoint
CREATE INDEX "sourcing_request_user_idx" ON "sourcing_request" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "sourcing_request_status_idx" ON "sourcing_request" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "sourcing_request_category_idx" ON "sourcing_request" USING btree ("category");