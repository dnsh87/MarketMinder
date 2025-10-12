CREATE TABLE "holdings" (
	"id" varchar PRIMARY KEY NOT NULL,
	"symbol" text NOT NULL,
	"quantity" integer NOT NULL,
	"avg_price" numeric(10, 2) NOT NULL,
	"current_price" numeric(10, 2) NOT NULL,
	"invested_value" numeric(12, 2) NOT NULL,
	"current_value" numeric(12, 2) NOT NULL,
	"pnl" numeric(12, 2) NOT NULL,
	"pnl_percent" numeric(6, 2) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" varchar PRIMARY KEY NOT NULL,
	"symbol" text NOT NULL,
	"type" text NOT NULL,
	"order_type" text NOT NULL,
	"quantity" integer NOT NULL,
	"price" numeric(10, 2),
	"trigger_price" numeric(10, 2),
	"status" text NOT NULL,
	"timestamp" timestamp DEFAULT now() NOT NULL,
	"executed_price" numeric(10, 2)
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"username" text NOT NULL,
	"password" text NOT NULL,
	CONSTRAINT "users_username_unique" UNIQUE("username")
);
--> statement-breakpoint
CREATE TABLE "watchlists" (
	"id" varchar PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"stocks" text[] DEFAULT ARRAY[]::text[] NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
