import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";

/**
 * Super Admin auth (v2): the ONLY login on the platform.
 * Credentials are validated against ADMIN_EMAIL / ADMIN_PASSWORD_HASH env vars
 * (the same values seeded into the `admins` table when a DB is configured).
 * Generate a hash with:  npm run hash:admin -- "your-password"
 */
const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/admin/login" },
  providers: [
    Credentials({
      name: "Super Admin",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;
        const adminEmail = process.env.ADMIN_EMAIL;
        const adminHash = process.env.ADMIN_PASSWORD_HASH;
        if (!adminEmail || !adminHash || adminHash.includes("replacewith")) return null;
        if (parsed.data.email.toLowerCase() !== adminEmail.toLowerCase()) return null;
        const ok = await bcrypt.compare(parsed.data.password, adminHash);
        if (!ok) return null;
        return { id: "super-admin", email: adminEmail, name: "Super Admin" };
      },
    }),
  ],
});
