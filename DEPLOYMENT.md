# Deploying Novellon — GitHub → Cloudflare Pages

Novellon is a Next.js 15 app deployed on **Cloudflare Pages**, with
**Postgres on Supabase** (the chosen provider and source of truth) and
**Cloudflare R2** for book files/covers (Phase 3). A custom domain is
connected later (step 7).

> Status (Phase 0+1): this document + `wrangler.toml` are the deliverable.
> The adapter install in step 3 is intentionally NOT done yet — it happens at
> first deploy so the plain `npm run build` gate stays green during development.

---

## 1. Push to GitHub

```bash
cd global-digital-library
git init && git add . && git commit -m "Novellon — Phase 0+1"
git remote add origin <Arman's GitHub repo URL>
git push -u origin main
```

`.env.local` is git-ignored — secrets never go to GitHub. Production values
live only in the Cloudflare Pages dashboard (step 4).

## 2. Database — Supabase Postgres (the chosen provider)

1. Create a project at supabase.com (pick a region close to your readers).
2. In the Supabase dashboard: **Connect → Connection string → Transaction
   pooler** (port **6543**). Copy that string — it looks like
   `postgres://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:6543/postgres`.
3. That string is your production `DATABASE_URL` (step 4). Always use the
   **pooler** string in production — Cloudflare's serverless environment
   opens many short-lived connections, and the pooler absorbs them.

The app talks to Supabase purely as Postgres: Drizzle ORM + the `pg` driver,
connection always from `DATABASE_URL`. No Supabase JS client is used — auth
is Novellon's own Auth.js Super Admin login, and file storage is Cloudflare
R2, so `supabase-js` is deliberately not a dependency.

(Neon, or Cloudflare Hyperdrive in front of Supabase, would also work with a
one-line `DATABASE_URL` change — mentioned only as alternatives; Supabase is
the primary path.)

## 3. Cloudflare Pages — connect the repo

1. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git**
   → select the Novellon repo.
2. **Framework preset: Next.js.**
3. **Adapter (required for Next.js on Pages):** Novellon uses
   **OpenNext — `@opennextjs/cloudflare`** (the actively maintained successor
   to the deprecated `@cloudflare/next-on-pages`). At first-deploy time:

   ```bash
   npm install @opennextjs/cloudflare
   # build command (Pages dashboard):  npx @opennextjs/cloudflare build
   # deploy command (if using Wrangler): npx @opennextjs/cloudflare deploy
   ```

   For plain Pages Git integration, set:
   - **Build command:** `npx @opennextjs/cloudflare build`
   - **Build output directory:** `.open-next` (per the adapter's output;
     `wrangler.toml` currently notes the legacy `.vercel/output/static` path
     used by next-on-pages — update it to the OpenNext output when the
     adapter is installed).
   - **Node.js version:** 20+ (set `NODE_VERSION=20` env var if prompted).
4. `wrangler.toml` already sets `compatibility_date` and the
   `nodejs_compat` flag, which the adapter requires.

## 4. Environment variables (Pages → Settings → Environment variables)

Set these for **Production** (and Preview if you want working previews):

| Variable | Notes |
|---|---|
| `DATABASE_URL` | Supabase pooler string (port 6543) from step 2 |
| `AUTH_SECRET` | `openssl rand -base64 32` |
| `ADMIN_EMAIL` | Super Admin login email |
| `ADMIN_PASSWORD_HASH` | `npm run hash:admin -- "your-password"` (bcrypt) |
| `NEXT_PUBLIC_ADMIN_WHATSAPP` | `923498171873` (Arman's WhatsApp, intl. format) |
| `R2_ACCOUNT_ID` | Cloudflare account id (Phase 3 storage) |
| `R2_ACCESS_KEY_ID` | R2 API token key id |
| `R2_SECRET_ACCESS_KEY` | R2 API token secret |
| `R2_BUCKET` | e.g. `novellon-library` |
| `R2_PUBLIC_BASE_URL` | Public bucket URL / custom storage domain |

## 5. Migrate + seed the production database

Run once per environment, from your machine (not in the Pages build):

```bash
DATABASE_URL=<Supabase pooler URL> npm run db:migrate
DATABASE_URL=<Supabase pooler URL> ADMIN_EMAIL=... ADMIN_PASSWORD_HASH=... npm run db:seed
```

The seed is idempotent (upserts categories/authors, refreshes demo chapters,
upserts the admin row from the env values).

## 6. Runtime notes (Node vs Edge)

- Public pages (home, library, book, reader, publish) are RSC/static-friendly
  and adapter-safe.
- **Node runtime is required** for: Auth.js credential validation (bcryptjs),
  admin server actions (Drizzle writes), and the seed/migration scripts.
  The OpenNext adapter runs these in the `nodejs_compat` environment on
  Cloudflare Workers — no refactor needed, but do not force these routes to
  a pure edge runtime.
- The 3D hero is client-only (dynamically imported, `ssr: false`) and never
  blocks first paint.

## 7. Custom domain (later)

1. Pages project → **Custom domains → Set up a domain** → enter the domain.
2. If the domain's DNS is on Cloudflare, the CNAME is created automatically;
   otherwise add the CNAME Cloudflare shows you at your registrar.
3. Update `NEXT_PUBLIC_SITE_URL` (used for canonical/OG URLs) once live.

## 8. Storage note — Cloudflare R2 (Phase 3)

Book files (PDF/EPUB) and cover images will live in R2, served via
`R2_PUBLIC_BASE_URL` or signed URLs generated server-side. The `books.cover_url`
column already anticipates public R2 URLs. No upload implementation exists yet;
the `R2_*` env vars are placeholders so the deploy config is complete.
