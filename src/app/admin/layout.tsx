import Link from "next/link";
import { signOut } from "@/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b hairline bg-[#060913]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5">
          <Link href="/admin" className="flex items-baseline gap-3">
            <span className="font-display text-xl">
              <span className="gold-text">Novellon</span>
            </span>
            <span className="text-[11px] uppercase tracking-[0.3em] text-white/40">
              Super Admin
            </span>
          </Link>
          <nav className="flex items-center gap-1 text-sm">
            <Link href="/admin/books" className="rounded-full px-3 py-1.5 text-white/75 hover:bg-white/5 hover:text-white">Books</Link>
            <Link href="/admin/authors" className="rounded-full px-3 py-1.5 text-white/75 hover:bg-white/5 hover:text-white">Authors</Link>
            <Link href="/admin/categories" className="rounded-full px-3 py-1.5 text-white/75 hover:bg-white/5 hover:text-white">Categories</Link>
            <Link href="/admin/reviews" className="rounded-full px-3 py-1.5 text-white/75 hover:bg-white/5 hover:text-white">Reviews</Link>
            <Link href="/en" className="rounded-full px-3 py-1.5 text-white/50 hover:bg-white/5 hover:text-white">View Site</Link>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/admin/login" });
              }}
            >
              <button className="rounded-full border border-white/15 px-3.5 py-1.5 text-white/70 transition hover:bg-white/5 hover:text-white">
                Sign out
              </button>
            </form>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl px-5 py-10">{children}</main>
    </div>
  );
}
