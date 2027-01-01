# Gitfolio Maker

**Turn your GitHub profile into a portfolio worth sharing.**

Gitfolio Maker transforms your GitHub profile and repositories into a clean, personalized developer portfolio. Enter a GitHub username, preview the profile, and generate a dedicated portfolio page without manually building one from scratch.

## ✨ Features

- **Instant Profile Preview** — Enter a GitHub username to preview profile information before generating a portfolio.
- **Automatic Portfolio Generation** — Generate a dedicated portfolio page using GitHub profile and repository data.
- **Three Visual Themes** — Choose a style that suits you:
  - **Editorial** — A warm, cream-colored design with an editorial feel.
  - **Mono** — A minimal, monochromatic aesthetic.
  - **Sketchbook** — A playful style with soft, pink-toned colors.
- **GitHub Integration** — Fetches public profile and repository information through the GitHub API.
- **Responsive Interface** — A polished experience across different screen sizes.
- **Shareable Portfolio URLs** — Each generated portfolio has its own URL that you can share.
- **Light and Dark Modes** — Switch the appearance of your generated portfolio.
- **GitHub Login** — Optionally sign in to save the theme and projects your portfolio opens with.
- **Cached GitHub Data** — Profiles and repositories are cached for about an hour to stay within GitHub's rate limits.
- **Modern UI** — A dreamy visual identity with subtle interactions and carefully considered typography.

## 🛠️ Tech Stack

- [Next.js](https://nextjs.org/) — React framework and App Router
- [React](https://react.dev/) — UI components
- [TypeScript](https://www.typescriptlang.org/) — Type safety
- [Tailwind CSS](https://tailwindcss.com/) — Styling
- [GitHub REST API](https://docs.github.com/en/rest) — Profile and repository data
- [Auth.js](https://authjs.dev/) — GitHub login
- [PostgreSQL](https://www.postgresql.org/) and [Drizzle ORM](https://orm.drizzle.team/) — Saved portfolios
- [Bun](https://bun.sh/) — JavaScript runtime and package manager

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

- [Bun](https://bun.sh/docs/installation)
- A GitHub account
- A GitHub personal access token for API access

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/Hbsnippet/Gitfolio-Maker.git
cd Gitfolio-Maker
```

**2. Install dependencies**

```bash
bun install
```

**3. Configure environment variables**

Copy `.env.example` to `.env.local` and fill in `GITHUB_TOKEN`. The other variables are only needed for login and saved portfolios.

Keep your token private. Never commit `.env.local` or expose the token through client-side code.

**4. Start the development server**

```bash
bun dev
```

**5. Open the application**

Visit [http://localhost:3000](http://localhost:3000) in your browser.

## 💡 How It Works

1. Enter a GitHub username.
2. Preview the GitHub profile information.
3. Generate a personalized portfolio.
4. Explore the generated page and choose a visual theme.
5. Share your portfolio URL.

### Login and saved portfolios

Portfolios work without an account. When the four account variables below are set, a **Customize** page appears at `/dashboard`:

- Login uses a GitHub OAuth app and asks for the public profile only. The session is an encrypted cookie.
- Settings are stored in one Postgres table, `portfolios`, keyed by GitHub's numeric user id so that a renamed account keeps its settings.
- GitHub responses and saved settings are cached with `use cache: remote`. Rate limit errors and outages are never cached. Saving, or pressing **Refresh from GitHub**, clears the affected entries immediately.

To turn it on, create an OAuth app at https://github.com/settings/developers with the callback URL `<your site>/api/auth/callback/github` (`http://localhost:3000/api/auth/callback/github` for local work).

`bun run build` applies database migrations first. For local development run `DATABASE_URL=... bun run db:migrate` once. After editing `lib/db/schema.ts`, run `bun run db:generate` and commit the new file in `drizzle/`.

## 📁 Project Structure

```text
app/
├── api/
│   ├── auth/
│   ├── embed/
│   └── github/
│       └── [username]/
├── [username]/
│   ├── loading.tsx
│   └── page.tsx
├── dashboard/
├── globals.css
├── layout.tsx
└── page.tsx

components/
├── dashboard/
├── home/
└── portfolio/
    ├── about-section.tsx
    ├── contribution-heatmap.tsx
    ├── language-list.tsx
    ├── portfolio-footer.tsx
    ├── portfolio-shell.tsx
    ├── profile-hero.tsx
    └── project-list.tsx

drizzle/          # SQL migrations
lib/
├── db/
├── accounts.ts
├── auth.ts
├── github.ts
├── portfolios.ts
└── utils.ts
```

*The structure above highlights the main application areas; additional UI components and configuration files may exist.*

## 🔐 Environment Variables

| Variable | Purpose |
|---|---|
| `GITHUB_TOKEN` | Server-side GitHub API authentication. Required. |
| `AUTH_SECRET` | Random string that encrypts login sessions. |
| `AUTH_GITHUB_ID` | Client ID of the GitHub OAuth app. |
| `AUTH_GITHUB_SECRET` | Client secret of the GitHub OAuth app. |
| `DATABASE_URL` | Postgres connection string for saved portfolios. |
| `DATABASE_URL_UNPOOLED` | Optional direct connection used for migrations. |

Never expose secrets using a `NEXT_PUBLIC_` prefix. Keep environment variables configured on your deployment platform as well as locally.

## 🌐 Deployment

Gitfolio Maker can be deployed to [Vercel](https://vercel.com/), which supports Next.js applications.

1. Import the repository into Vercel.
2. Configure the required GitHub token as a server-side environment variable.
3. Deploy the application.
4. Verify that profile previews and generated portfolio pages work in production.

## 🗺️ Roadmap

Potential areas for future improvements:

- More portfolio themes and customization options.
- Additional portfolio sections and layout controls.
- Improved loading, validation, and API error states.
- Further accessibility and performance improvements.

## 🤝 Contributing

Contributions, ideas, and feedback are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test your changes locally.
5. Open a pull request describing your improvements.

## 📄 License

No license has been specified here. Add a `LICENSE` file and update this section when you choose a license.

---

**Built for developers who want a better way to showcase their work.**

If you find Gitfolio Maker useful, consider giving the repository a ⭐ on GitHub.
