ALTER TABLE "family_members" ADD COLUMN "login_key" text;--> statement-breakpoint
ALTER TABLE "family_members" ADD COLUMN "password_hash" text;--> statement-breakpoint
ALTER TABLE "family_members" ADD CONSTRAINT "family_members_login_key_unique" UNIQUE("login_key");