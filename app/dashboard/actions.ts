"use server";

import { refresh, updateTag } from "next/cache";
import { getCurrentUser, signIn, signOut } from "@/lib/auth";
import { githubCacheTag } from "@/lib/github";
import {
  isPortfolioMode,
  isPortfolioPreset,
  MAX_PROJECTS,
} from "@/lib/portfolio-theme";
import {
  portfolioCacheTag,
  savePortfolioSettings,
  type PortfolioSettings,
} from "@/lib/portfolios";

export type ActionResult = { ok: boolean; message: string };

const SIGNED_OUT: ActionResult = {
  ok: false,
  message: "You are signed out. Sign in again to continue.",
};

export async function signInWithGithub() {
  await signIn("github", { redirectTo: "/dashboard" });
}

export async function signOutOfGitfolio() {
  await signOut({ redirectTo: "/" });
}

// Server Actions are public endpoints, so the input is not trusted to match its type.
function parseSettings(input: unknown): PortfolioSettings | null {
  const { preset, mode, projectIds } = (input ?? {}) as Record<string, unknown>;

  if (typeof preset !== "string" || !isPortfolioPreset(preset)) return null;
  if (typeof mode !== "string" || !isPortfolioMode(mode)) return null;
  if (!Array.isArray(projectIds) || projectIds.length > MAX_PROJECTS) return null;
  if (!projectIds.every((id) => Number.isSafeInteger(id) && id > 0)) return null;

  return { preset, mode, projectIds: [...new Set<number>(projectIds)] };
}

export async function savePortfolio(
  input: PortfolioSettings
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;

  const settings = parseSettings(input);
  if (!settings) return { ok: false, message: "Those settings are not valid." };

  try {
    await savePortfolioSettings(user.githubId, settings);
  } catch (error) {
    console.error("Could not save portfolio", error);
    return { ok: false, message: "Could not save. Please try again." };
  }

  updateTag(portfolioCacheTag(user.githubId));
  return { ok: true, message: "Saved. Your portfolio is updated." };
}

export async function refreshGithubData(): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;

  updateTag(githubCacheTag(user.login));
  refresh();
  return { ok: true, message: "Fetched the latest from GitHub." };
}
