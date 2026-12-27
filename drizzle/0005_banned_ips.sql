CREATE TABLE "banned_ip" (
	"id" text PRIMARY KEY NOT NULL,
	"ip" text NOT NULL,
	"reason" text NOT NULL,
	"banned_by" text,
	"expires_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "banned_ip_ip_unique" UNIQUE ("ip")
);
--> statement-breakpoint
ALTER TABLE "banned_ip" ADD CONSTRAINT "banned_ip_banned_by_user_id_fk" FOREIGN KEY ("banned_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;
