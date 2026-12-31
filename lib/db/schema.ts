import { bigint, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import type { PortfolioMode, PortfolioPreset } from "@/lib/portfolio-theme";

export const portfolios = pgTable("portfolios", {
  // GitHub's numeric id rather than the username, because usernames can be
  // renamed and then claimed by someone else.
  githubId: bigint("github_id", { mode: "number" }).primaryKey(),
  preset: text("preset").$type<PortfolioPreset>().notNull(),
  mode: text("mode").$type<PortfolioMode>().notNull(),
  // GitHub repository ids in display order. Empty means "choose automatically".
  projectIds: bigint("project_ids", { mode: "number" }).array().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
