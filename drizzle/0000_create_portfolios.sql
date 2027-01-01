CREATE TABLE "portfolios" (
	"github_id" bigint PRIMARY KEY NOT NULL,
	"preset" text NOT NULL,
	"mode" text NOT NULL,
	"project_ids" bigint[] NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
