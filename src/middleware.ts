import NextAuth from "next-auth";
import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe middleware: protects /admin/* (except the login page) without
 * pulling bcrypt into the edge runtime. Full credential validation happens
 * in src/auth.ts (Node runtime).
 */
const authConfig: NextAuthConfig = {
  session: { strategy: "jwt" },
  pages: { signIn: "/admin/login" },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      if (pathname === "/admin/login") return true;
      if (pathname.startsWith("/admin")) return Boolean(auth?.user);
      return true;
    },
  },
};

const { auth } = NextAuth(authConfig);

export default auth;

export const config = { matcher: ["/admin/:path*"] };
