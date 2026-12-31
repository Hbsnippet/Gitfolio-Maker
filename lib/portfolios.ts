import "server-only";
import { eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { accountsEnabled } from "@/lib/accounts";
import { getDb } from "@/lib/db";
import { portfolios } from "@/lib/db/schema";
import type { GithubRepository } from "@/lib/github";
import type { PortfolioMode, PortfolioPreset } from "@/lib/portfolio-theme";

export type PortfolioSettings = {
  preset: PortfolioPreset;
  mode: PortfolioMode;
  projectIds: number[];
};

export function portfolioCacheTag(githubId: number) {
  return `portfolio:${githubId}`;
}

/** Saved settings, or null when the user never saved any. Throws if the database fails. */
export async function loadPortfolio(
  githubId: number
): Promise<PortfolioSettings | null> {
  "use cache: remote";
  cacheTag(portfolioCacheTag(githubId));
  cacheLife("days");

  const [row] = await getDb()
    .select({
      preset: portfolios.preset,
      mode: portfolios.mode,
      projectIds: portfolios.projectIds,
    })
    .from(portfolios)
    .where(eq(portfolios.githubId, githubId));

  return row ?? null;
}

/** For public pages: a database problem falls back to the default portfolio. */
export async function getSavedPortfolio(githubId: number) {
  if (!accountsEnabled()) return null;

  try {
    return await loadPortfolio(githubId);
  } catch (error) {
    console.error("Could not load saved portfolio", error);
    return null;
  }
}

export async function savePortfolioSettings(
  githubId: number,
  settings: PortfolioSettings
) {
  await getDb()
    .insert(portfolios)
    .values({ githubId, ...settings })
    .onConflictDoUpdate({
      target: portfolios.githubId,
      set: { ...settings, updatedAt: new Date() },
    });
}

/** Saved ids in their saved order, skipping repositories that no longer exist. */
export function pickProjects(
  repositories: GithubRepository[],
  projectIds: number[]
) {
  const byId = new Map(repositories.map((repo) => [repo.id, repo]));

  return projectIds.flatMap((id) => byId.get(id) ?? []);
}
