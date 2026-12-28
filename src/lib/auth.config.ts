import type { NextAuthConfig } from "next-auth";
import { NextResponse } from "next/server";
import { rebrandRedirectUrl } from "@/lib/rebrand";

// Edge-safe config (no Prisma / Node APIs)
export const authConfig = {
  providers: [],
  pages: {
    signIn: "/login",
  },
  session: { strategy: "jwt" },
  callbacks: {
    authorized({ auth, request }) {
      const target = rebrandRedirectUrl({
        hostname: request.nextUrl.hostname,
        forwardedHost: request.headers.get("x-forwarded-host"),
        host: request.headers.get("host"),
        pathname: request.nextUrl.pathname,
        search: request.nextUrl.search,
      });
      if (target) return NextResponse.redirect(target, 301);

      const isAdmin = request.nextUrl.pathname.startsWith("/admin");
      if (isAdmin) return !!auth?.user;
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        (session.user as { role?: string }).role = token.role as string;
      }
      return session;
    },
  },
  trustHost: true,
} satisfies NextAuthConfig;
