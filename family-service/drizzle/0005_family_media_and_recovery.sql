CREATE TABLE "family_memory_media" (
	"memory_id" uuid PRIMARY KEY NOT NULL,
	"mime" text NOT NULL,
	"ciphertext" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "family_recovery_grants" (
	"member_id" uuid PRIMARY KEY NOT NULL,
	"token_hash" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	CONSTRAINT "family_recovery_grants_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
ALTER TABLE "family_memories" ADD COLUMN "shared_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "family_memory_media" ADD CONSTRAINT "family_memory_media_memory_id_family_memories_id_fk" FOREIGN KEY ("memory_id") REFERENCES "public"."family_memories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_recovery_grants" ADD CONSTRAINT "family_recovery_grants_member_id_family_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."family_members"("id") ON DELETE cascade ON UPDATE no action;