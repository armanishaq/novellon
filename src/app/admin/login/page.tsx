import { signIn } from "@/auth";
import { AuthError } from "next-auth";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col justify-center px-5">
      <div className="glass rounded-[2rem] p-8">
        <p className="text-center font-display text-3xl">
          <span className="gold-text">Novellon</span>
        </p>
        <h1 className="mt-2 text-center text-sm uppercase tracking-[0.3em] text-white/50">
          Super Admin Login
        </h1>
        <p className="mt-3 text-center text-xs leading-relaxed text-white/40">
          The only login on Novellon. Readers never need an account — every book is free.
        </p>
        {error && (
          <p className="mt-5 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-2.5 text-center text-sm text-red-200">
            Invalid email or password.
          </p>
        )}
        <form
          className="mt-6 space-y-4"
          action={async (formData) => {
            "use server";
            try {
              await signIn("credentials", {
                email: formData.get("email"),
                password: formData.get("password"),
                redirectTo: "/admin",
              });
            } catch (err) {
              if (err instanceof AuthError) {
                const { redirect } = await import("next/navigation");
                redirect("/admin/login?error=1");
              }
              throw err;
            }
          }}
        >
          <div>
            <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.22em] text-[#ddba63]/80" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="w-full rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-sm text-[#f3ead3] outline-none focus:border-[#ddba63]/60"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.22em] text-[#ddba63]/80" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="w-full rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-sm text-[#f3ead3] outline-none focus:border-[#ddba63]/60"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-full bg-gradient-to-r from-[#e8c97a] to-[#c9a44a] py-3 text-sm font-semibold text-[#14100a] transition hover:brightness-110"
          >
            Sign in
          </button>
        </form>
      </div>
    </div>
  );
}
