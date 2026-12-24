CREATE TABLE "delivery_location_history" (
	"id" text PRIMARY KEY NOT NULL,
	"tracking_id" text NOT NULL,
	"location" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "delivery_tracking" (
	"id" text PRIMARY KEY NOT NULL,
	"order_id" text NOT NULL,
	"tracking_number" text NOT NULL,
	"courier_name" text,
	"courier_phone" text,
	"courier_vehicle" text,
	"current_location" jsonb,
	"estimated_delivery_time" timestamp with time zone,
	"actual_delivery_time" timestamp with time zone,
	"pickup_location" jsonb,
	"dropoff_location" jsonb,
	"status" text DEFAULT 'pending' NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "delivery_tracking_order_id_unique" UNIQUE("order_id"),
	CONSTRAINT "delivery_tracking_tracking_number_unique" UNIQUE("tracking_number")
);
--> statement-breakpoint
ALTER TABLE "delivery_location_history" ADD CONSTRAINT "delivery_location_history_tracking_id_delivery_tracking_id_fk" FOREIGN KEY ("tracking_id") REFERENCES "public"."delivery_tracking"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "delivery_tracking" ADD CONSTRAINT "delivery_tracking_order_id_order_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."order"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "delivery_location_history_tracking_idx" ON "delivery_location_history" USING btree ("tracking_id","created_at");--> statement-breakpoint
CREATE INDEX "delivery_tracking_order_idx" ON "delivery_tracking" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "delivery_tracking_number_idx" ON "delivery_tracking" USING btree ("tracking_number");