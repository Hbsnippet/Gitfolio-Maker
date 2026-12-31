"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  refreshGithubData,
  savePortfolio,
  type ActionResult,
} from "@/app/dashboard/actions";
import {
  MAX_PROJECTS,
  PORTFOLIO_PRESETS,
  PRESET_META,
  type PortfolioMode,
} from "@/lib/portfolio-theme";
import type { PortfolioSettings } from "@/lib/portfolios";

type EditorRepository = {
  id: number;
  name: string;
  description: string | null;
  stars: number;
  fork: boolean;
};

const MODES: PortfolioMode[] = ["light", "dark"];

export function PortfolioEditor({
  login,
  repositories,
  initial,
}: {
  login: string;
  repositories: EditorRepository[];
  initial: PortfolioSettings;
}) {
  const [preset, setPreset] = useState(initial.preset);
  const [mode, setMode] = useState(initial.mode);
  const [chosenIds, setChosenIds] = useState(initial.projectIds);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();

  // Repositories deleted or made private since the last save are left out.
  const projectIds = chosenIds.filter((id) =>
    repositories.some((repo) => repo.id === id)
  );
  const full = projectIds.length >= MAX_PROJECTS;

  function toggleProject(id: number) {
    setResult(null);
    setChosenIds(
      projectIds.includes(id)
        ? projectIds.filter((chosen) => chosen !== id)
        : [...projectIds, id]
    );
  }

  function run(action: () => Promise<ActionResult>) {
    setResult(null);
    startTransition(async () => {
      try {
        setResult(await action());
      } catch {
        setResult({ ok: false, message: "Unable to connect. Please try again." });
      }
    });
  }

  return (
    <form
      className="mt-10 space-y-10"
      onSubmit={(event) => {
        event.preventDefault();
        run(() => savePortfolio({ preset, mode, projectIds }));
      }}
    >
      <fieldset>
        <legend className="text-lg font-semibold">Theme</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {PORTFOLIO_PRESETS.map((id) => (
            <label key={id} className="home-choice">
              <input
                type="radio"
                name="preset"
                className="sr-only"
                checked={preset === id}
                onChange={() => {
                  setResult(null);
                  setPreset(id);
                }}
              />
              <span
                aria-hidden
                className="pf-swatch shrink-0"
                style={{ background: PRESET_META[id].swatch }}
              />
              <span>
                <span className="block font-medium">{PRESET_META[id].label}</span>
                <span className="block text-sm text-home-soft">
                  {PRESET_META[id].description}
                </span>
              </span>
            </label>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:max-w-xs">
          {MODES.map((id) => (
            <label key={id} className="home-choice justify-center capitalize">
              <input
                type="radio"
                name="mode"
                className="sr-only"
                checked={mode === id}
                onChange={() => {
                  setResult(null);
                  setMode(id);
                }}
              />
              {id}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-lg font-semibold">Projects</legend>
        <p className="mt-1 text-sm text-home-soft">
          {projectIds.length > 0
            ? `${projectIds.length} chosen. They appear in the order you pick them.`
            : "None chosen, so your most starred repositories are shown."}
        </p>
        {repositories.length > 0 ? (
          <ul className="mt-3 grid gap-3">
            {repositories.map((repo) => {
              const position = projectIds.indexOf(repo.id) + 1;

              return (
                <li key={repo.id}>
                  <label className="home-choice">
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={position > 0}
                      disabled={full && position === 0}
                      onChange={() => toggleProject(repo.id)}
                    />
                    <span
                      aria-hidden
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-home-ink text-sm font-semibold ${
                        position > 0 ? "bg-home-hi" : "opacity-30"
                      }`}
                    >
                      {position || ""}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block wrap-anywhere font-medium">
                        {repo.name}
                      </span>
                      {repo.description && (
                        <span className="line-clamp-1 text-sm text-home-soft">
                          {repo.description}
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 text-sm text-home-soft">
                      {repo.fork ? "Fork" : `★ ${repo.stars}`}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-3 text-home-soft">You have no public repositories yet.</p>
        )}
      </fieldset>

      <div className="sticky bottom-0 -mx-6 border-t border-home-faint bg-home-bg px-6 py-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={pending}
            className="home-btn home-btn-main"
          >
            {pending ? "Working…" : "Save"}
          </button>
          <Link href={`/${encodeURIComponent(login)}`} className="home-btn">
            View portfolio
          </Link>
          <button
            type="button"
            disabled={pending}
            onClick={() => run(refreshGithubData)}
            className="home-btn"
          >
            Refresh from GitHub
          </button>
        </div>
        <p
          role="status"
          className={`mt-2 min-h-6 text-sm ${
            result && !result.ok ? "text-[var(--home-err)]" : "text-home-soft"
          }`}
        >
          {result?.message}
        </p>
      </div>
    </form>
  );
}
