const ACCOUNT_VARIABLES = [
  "AUTH_SECRET",
  "AUTH_GITHUB_ID",
  "AUTH_GITHUB_SECRET",
  "DATABASE_URL",
] as const;

/**
 * Login and saved portfolios are optional: without these variables the
 * generator and the public portfolios keep working and the account UI is hidden.
 */
export function accountsEnabled() {
  return ACCOUNT_VARIABLES.every((name) => Boolean(process.env[name]));
}
