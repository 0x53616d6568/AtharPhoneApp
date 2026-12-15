CREATE TABLE "family_unit_messages" (
	"id" uuid PRIMARY KEY NOT NULL,
	"unit_id" uuid NOT NULL,
	"sender_id" uuid NOT NULL,
	"body" text NOT NULL,
	"client_message_id" uuid NOT NULL,
	"created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "family_unit_messages" ADD CONSTRAINT "family_unit_messages_unit_id_family_units_id_fk" FOREIGN KEY ("unit_id") REFERENCES "public"."family_units"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_unit_messages" ADD CONSTRAINT "family_unit_messages_sender_id_family_members_id_fk" FOREIGN KEY ("sender_id") REFERENCES "public"."family_members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "family_unit_messages_client_idx" ON "family_unit_messages" USING btree ("sender_id","client_message_id");--> statement-breakpoint
CREATE INDEX "family_unit_messages_unit_idx" ON "family_unit_messages" USING btree ("unit_id","created_at");