import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { signInWithGithub, signOutOfGitfolio } from "@/app/dashboard/actions";
import { PortfolioEditor } from "@/components/dashboard/portfolio-editor";
import { accountsEnabled } from "@/lib/accounts";
import { getCurrentUser, type CurrentUser } from "@/lib/auth";
import { listPublicRepositories } from "@/lib/github";
import { DEFAULT_MODE, DEFAULT_PRESET } from "@/lib/portfolio-theme";
import { loadPortfolio, type PortfolioSettings } from "@/lib/portfolios";

export const metadata: Metadata = { title: "Customize · gitfolio" };

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <div className="home flex flex-1 flex-col">
      <header className="home-nav">
        <div className="home-wrap w-full">
          <Link className="home-logo" href="/">
            gitfolio
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12">
        <Suspense fallback={<p className="text-home-soft">Loading…</p>}>
          <Dashboard searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}

async function Dashboard({
  searchParams,
}: Pick<PageProps<"/dashboard">, "searchParams">) {
  // Reading the session re-encrypts its cookie with random values, which Next.js
  // only allows at request time.
  await connection();

  const { error } = await searchParams;

  if (!accountsEnabled()) {
    return (
      <Notice title="Customizing is not available">
        This site has not turned on accounts. You can still generate a portfolio
        from the home page.
      </Notice>
    );
  }

  const user = await getCurrentUser();

  if (!user) {
    return (
      <Notice title="Customize your portfolio">
        <p>
          Sign in with GitHub to choose the theme and projects that people see on
          your page. Gitfolio only reads your public profile.
        </p>
        {error && (
          <p role="alert" className="home-error">
            Sign in did not finish. Please try again.
          </p>
        )}
        <form action={signInWithGithub} className="mt-6">
          <button type="submit" className="home-btn home-btn-main">
            Sign in with GitHub
          </button>
        </form>
      </Notice>
    );
  }

  return <Editor user={user} />;
}

async function Editor({ user }: { user: CurrentUser }) {
  let saved: PortfolioSettings | null;

  try {
    saved = await loadPortfolio(user.githubId);
  } catch (error) {
    // Showing defaults here would let a save overwrite the real settings.
    console.error("Could not load portfolio for editing", error);
    return (
      <Notice title="Could not load your settings">
        Nothing was lost. Please refresh the page in a moment.
      </Notice>
    );
  }

  const result = await listPublicRepositories(user.login);

  if (!result.ok) {
    return (
      <Notice title="Could not load your repositories">
        {result.error} Please try again in a moment.
      </Notice>
    );
  }

  const repositories = [...result.data]
    .sort(
      (a, b) =>
        Number(a.fork) - Number(b.fork) ||
        b.stargazers_count - a.stargazers_count
    )
    .map(({ id, name, description, stargazers_count, fork }) => ({
      id,
      name,
      description,
      stars: stargazers_count,
      fork,
    }));

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold tracking-tight">
            Customize your portfolio
          </h1>
          <p className="mt-1 wrap-anywhere text-home-soft">
            Signed in as @{user.login}
          </p>
        </div>
        <form action={signOutOfGitfolio}>
          <button type="submit" className="home-btn">
            Sign out
          </button>
        </form>
      </div>
      <PortfolioEditor
        login={user.login}
        repositories={repositories}
        initial={
          saved ?? { preset: DEFAULT_PRESET, mode: DEFAULT_MODE, projectIds: [] }
        }
      />
    </>
  );
}

function Notice({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      <div className="mt-3 max-w-xl text-home-soft">{children}</div>
    </section>
  );
}
