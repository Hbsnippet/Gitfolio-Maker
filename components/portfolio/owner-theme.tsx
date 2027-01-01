"use client";

import { useLayoutEffect } from "react";
import {
  PF_CHANGE_EVENT,
  readPortfolioPrefs,
  type PortfolioMode,
  type PortfolioPreset,
} from "@/lib/portfolio-theme";

function show(preset: PortfolioPreset, mode: PortfolioMode) {
  const root = document.documentElement;
  root.dataset.pfTheme = preset;
  root.dataset.pfMode = mode;
  window.dispatchEvent(new Event(PF_CHANGE_EVENT));
}

/**
 * Opens a portfolio in the look its owner saved. Visitors can still switch, and
 * their own stored preference comes back when they leave the page.
 */
export function OwnerTheme({
  preset,
  mode,
}: {
  preset: PortfolioPreset;
  mode: PortfolioMode;
}) {
  // Client navigations. On a full load the script below has already done this.
  useLayoutEffect(() => {
    show(preset, mode);

    return () => {
      const prefs = readPortfolioPrefs();
      show(prefs.preset, prefs.mode);
    };
  }, [preset, mode]);

  // Runs before paint. The type differs on the client because React warns about
  // rendering executable scripts there.
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: `(function(r){r.setAttribute("data-pf-theme",${JSON.stringify(preset)});r.setAttribute("data-pf-mode",${JSON.stringify(mode)})})(document.documentElement)`,
      }}
    />
  );
}
