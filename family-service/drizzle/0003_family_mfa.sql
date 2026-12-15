CREATE TABLE "family_factors" (
	"member_id" uuid PRIMARY KEY NOT NULL,
	"secret" text NOT NULL,
	"enabled" boolean DEFAULT false NOT NULL,
	"last_step" integer DEFAULT -1 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "family_factors" ADD CONSTRAINT "family_factors_member_id_family_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."family_members"("id") ON DELETE cascade ON UPDATE no action;