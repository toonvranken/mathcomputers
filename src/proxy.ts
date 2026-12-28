import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

export default NextAuth(authConfig).auth;

export const config = {
  // Publieke pagina's (voor de doorverwijzing) én /admin (voor de login-check).
  // Statische bestanden overslaan zodat logo en CSS blijven laden.
  matcher: [
    "/((?!_next/static|_next/image|.*\\.(?:png|jpg|jpeg|gif|svg|ico|webp|woff2?)$).*)",
  ],
};
