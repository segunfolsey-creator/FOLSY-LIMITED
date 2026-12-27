CREATE TABLE "ip_attempt" (
	"id" text PRIMARY KEY NOT NULL,
	"ip" text NOT NULL,
	"kind" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "ip_attempt_lookup_idx" ON "ip_attempt" USING btree ("ip","kind","created_at");