import "server-only";
import NextAuth, { type DefaultSession } from "next-auth";
import GitHub from "next-auth/providers/github";
import { accountsEnabled } from "@/lib/accounts";

declare module "next-auth" {
  interface Session {
    user: { githubId: number; login: string } & DefaultSession["user"];
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    // Public profile only: no access to email, private repositories or writes.
    GitHub({ authorization: { params: { scope: "read:user" } } }),
  ],
  session: { strategy: "jwt" },
  pages: { signIn: "/dashboard", error: "/dashboard" },
  callbacks: {
    jwt({ token, profile }) {
      // `profile` is only present right after signing in.
      if (profile) {
        token.githubId = Number(profile.id);
        token.login = profile.login;
      }
      return token;
    },
    session({ session, token }) {
      session.user.githubId = token.githubId as number;
      session.user.login = token.login as string;
      return session;
    },
  },
});

export type CurrentUser = { githubId: number; login: string };

/** The signed-in GitHub user, or null. Reads cookies, so call it at request time. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  if (!accountsEnabled()) return null;

  const user = (await auth())?.user;

  if (!user || !Number.isSafeInteger(user.githubId) || !user.login) return null;

  return { githubId: user.githubId, login: user.login };
}
