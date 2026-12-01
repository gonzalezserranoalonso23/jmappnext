ALTER TABLE "users" ADD COLUMN "is_scheduled" boolean DEFAULT false NOT NULL;
--> statement-breakpoint
CREATE TABLE "user_schedules" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"day_of_week" integer NOT NULL,
	"entry_time" time NOT NULL,
	"exit_time" time NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user_schedules" ADD CONSTRAINT "user_schedules_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "user_schedules" ADD CONSTRAINT "user_schedules_day_of_week_check" CHECK ("day_of_week" BETWEEN 0 AND 6);
--> statement-breakpoint
ALTER TABLE "user_schedules" ADD CONSTRAINT "user_schedules_time_order_check" CHECK ("entry_time" < "exit_time");
