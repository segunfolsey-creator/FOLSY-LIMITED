ALTER TABLE "analytics_event" ADD COLUMN IF NOT EXISTS "ip" text;
CREATE INDEX IF NOT EXISTS "analytics_event_ip_idx" ON "analytics_event" ("ip");
