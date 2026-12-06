import { auth } from "@/auth";
import { redirect } from "next/navigation";

/** Guard for admin pages and server actions. Redirects to login when no session. */
export async function requireAdmin() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  return session;
}

/** Boolean variant for server actions that must return a result instead of redirecting. */
export async function isAdmin(): Promise<boolean> {
  const session = await auth();
  return Boolean(session?.user);
}
