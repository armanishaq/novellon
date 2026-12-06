# Novellon — The World-Class Digital Library

**Novellon** is a global digital library & bookstore for English and Urdu literature —
world history, novels, biographies, science and the classics — hand-published by its
founder and **free to read for everyone**.

Founded by **Arman Ishaq — Founder & Author**. Flagship novels: *Amanat-e-Noor* (اَمانتِ نور,
Urdu original) and its English edition *The Trust of Light*.

## Business model (v2 — read this first)

- **Admin-only publishing.** The ONLY login is the Super Admin. No public registration,
  no author accounts, no payments, no paywalls.
- **Authors are catalog entities** managed by the admin (name, bio, photo) — not users.
- **Author onboarding is WhatsApp.** The *Publish With Us* page and the floating WhatsApp
  button build a pre-filled `wa.me` message to the admin number
  (`NEXT_PUBLIC_ADMIN_WHATSAPP`, default `923498171873`).
- **Reading is free.** Reader bookmarks/progress live in the browser (localStorage).
  Ratings/reviews are anonymous and admin-moderated.

## Run locally

```bash
npm install
cp .env.example .env.local   # a ready .env.local is already generated for dev
npm run dev                  # http://localhost:3000  →  /en and /ur
```

The generated dev `.env.local` contains:

- `ADMIN_EMAIL=admin@novellon.local`
- Admin password **`ChangeMe123!`** (bcrypt-hashed into `ADMIN_PASSWORD_HASH`) — **dev-only: never reuse this password for the live site; set a fresh one via `ADMIN_PASSWORD_HASH` in Cloudflare Pages before deploying**
- No `DATABASE_URL` — the site serves the bundled seed catalog, and the admin panel
  runs in read-only demo mode with a clear banner.

Change the admin password any time:

```bash
npm run hash:admin -- "your-new-password"   # paste the hash into .env.local
```

Admin panel: http://localhost:3000/admin

## Deployment

Hosting target: **GitHub → Cloudflare Pages** (custom domain later), Postgres on
**Supabase** (the chosen provider — pooled connection string, port 6543), files on
**Cloudflare R2**. The full step-by-step workflow —
including the OpenNext Cloudflare adapter, required environment variables, and
Hyperdrive notes — is in [DEPLOYMENT.md](./DEPLOYMENT.md). `wrangler.toml` is
already in the repo root.

**Storage note:** book files (PDF/EPUB) and covers are planned for Cloudflare R2.
`.env.example` already carries the placeholders (`R2_ACCOUNT_ID`,
`R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_BASE_URL`);
there is no upload implementation in this phase — `books.cover_url` will point
at public R2 URLs when storage lands (Phase 3).

## Enable the real database

```bash
docker compose up -d          # local Postgres 16 (optional Meilisearch behind the "search" profile)
# set DATABASE_URL in .env.local (see .env.example) — locally the Docker URL,
# in production the Supabase pooler URL (port 6543)
npm run db:migrate            # applies src/db/migrations (incl. citext extension)
npm run db:seed               # categories, authors, books, chapters + admin row
npm run dev
```

Production database is **Supabase** — see [DEPLOYMENT.md](./DEPLOYMENT.md) step 2.

With a DB connected, the data layer reads from Postgres and the admin CRUD
(Books, Chapters, Authors, Categories) writes through server actions guarded by
the admin session. Without it, every read falls back to `src/db/seed-data.ts`.

## What's inside (Phase 0 + 1)

- Next.js 15 (App Router, RSC) + TypeScript + Tailwind CSS 4, `src/` layout.
- i18n shell: `/en` (LTR, Fraunces display serif) and `/ur` (RTL, Noto Nastaliq Urdu).
- **3D Hero**: React Three Fiber scene with five procedurally-built floating hardcover
  books (canvas-generated cover textures — the flagship Urdu cover renders اَمانتِ نور),
  soft shadows, mouse-tilt parallax; hover lifts a book, click brings it forward, opens
  its cover on a hinge and shows a glass preview card. Poster/2D fallback for
  no-WebGL and `prefers-reduced-motion`. Hero copy is server-rendered for LCP.
- Library catalog with category/language filters + instant search (client-side for now).
- Book pages with JSON-LD `Book` schema, chapter lists, star-rating display, and a
  cross-link between editions of the same work (Urdu original ↔ English edition).
- Chapter reader with correct LTR/RTL direction and Urdu typography (fully
  rebuilt as the page-flip E-Reader in Phase 2 — see below).
- Drizzle schema v2 (12 tables): admins, authors, categories, books, chapters, tags,
  book_tags, ratings, reviews, moderation_reports, job_queue, outbox_events —
  with generated migrations in `src/db/migrations`.
- Editions link: implemented in the seed-data layer (`editionGroup` slug shared by
  *Amanat-e-Noor* / *The Trust of Light*) + book-page UI, so no migration change was
  needed. In DB mode the field is not yet a column — see Phase 2 notes.

## What's inside (Phase 2 — added on top of Phase 0 + 1)

- **Full E-Reader** (`/[locale]/read/...`): a realistic 3D page-flip — a hinged
  leaf (rotateY, spine edge follows the book's reading direction) with a shade
  sweep on its paper back. Chapter text is paginated by a deterministic
  word budget (~185 words/page at the default size, scaled by text size and
  viewport width), so a bookmark's `{chapter, page}` address is stable and
  SSR-safe — no DOM measurement, no reflow. Navigate by arrow keys (mirrored
  in RTL), PageUp/PageDown, swipe, tap zones, or the toolbar. Flips are
  interruptible and collapse to instant swaps under `prefers-reduced-motion`.
- **Three moods, one system.** The reader, shelves, cards and controls share
  one set of CSS variables with exactly three themes — **Light**, **Dark**,
  and the signature **Royal Sepia / Library Gold** (the default). Switch from
  the header or the reader toolbar; the choice persists in localStorage
  (`novellon:theme`) and follows you across the site. Reader text size
  (4 steps) persists too.
- **Glass reading toolbar**: table-of-contents drawer (with this book's
  bookmarks), theme switcher, text size, bookmark toggle, prev/next — plus a
  top progress bar (scaleX, direction-aware) and an **animated bookmark
  ribbon** (SVG drop-in + stitch draw-on) on bookmarked pages.
- **Bookmarks & progress** live in localStorage (`novellon:bookmarks`,
  `novellon:progress`). The home and library pages show a **Continue Reading**
  card for returning readers, and **My Shelf** (`/[locale]/shelf`, linked in
  the header) lists all progress and bookmarks with resume/remove actions.
  Note: pagination adapts to viewport width, so a bookmark's page number is
  exact on the device that made it and approximate on a very different screen.
- **GSAP horizontal bookshelves** on the home page: *Trending Novels*
  (flagship editions first), *World History Classics*, and *Top Authors*.
  On wide, motion-safe screens the sections pin and scrub sideways
  (ScrollTrigger, function-based distance, full context cleanup); everywhere
  else they are native horizontal scroll-snap rails. The 3D hero is untouched.
- **Route transitions**: every locale route enters with one short
  fade-and-rise (CSS animation on the template wrapper), shelf → book →
  reader included.
- **Star ratings & reviews** on every book page:
  - *Ratings* are anonymous, one per visitor. The browser holds a stable
    visitor id; the server stores only its SHA-256 hash
    (`ratings.visitor_hash`, unique per book) and recomputes the book's
    average/count, which also feeds the JSON-LD `AggregateRating`.
  - *Reviews* (optional name, optional stars, body) are created as
    `pending` and only render publicly after the Super Admin approves them
    on the new **Admin → Reviews** page (approve / reject / back-to-pending /
    delete).
  - **No-DB (demo) mode behavior:** ratings and reviews cannot be shared or
    moderated without a database, so they are kept in the visitor's own
    localStorage — the rating still blends into the displayed average/count
    for that visitor, and their reviews show locally as "awaiting
    moderation". The JSON-LD aggregate stays at the seed/DB values in this
    mode. Bookmarks and progress are localStorage in *both* modes, by design.

## Deferred to Phase 3

- SEO hardening, sitemap automation, performance audit with field data.
- Cloudflare Pages deployment via the OpenNext adapter (see DEPLOYMENT.md).
- Postgres FTS / Meilisearch-backed search (catalog search is client-side today).
- `edition_group` as a real DB column.

## Project layout

```
src/
  app/[locale]/        # /en, /ur public site (home, library, book, read, publish)
  app/admin/           # Super Admin panel (login, dashboard, CRUD)
  app/api/auth/        # Auth.js route handler
  components/three/    # 3D hero (HeroScene + Hero wrapper with fallbacks)
  components/reader/   # Phase 2 E-Reader (page-flip, toolbar, TOC drawer)
  components/shelves/  # Phase 2 GSAP horizontal ShelfRail
  components/book/     # Phase 2 ratings + reviews (BookCommunity)
  components/shelf/    # Phase 2 My Shelf client (bookmarks + progress)
  components/theme/    # Phase 2 three-mood ThemeProvider + header toggle
  components/catalog/  # BookCard, CatalogBrowser, RatingStars
  components/admin/    # Admin forms
  db/schema/           # Drizzle schema v2 (one file per aggregate)
  db/seed-data.ts      # Bundled catalog (also the no-DB fallback)
  server/              # Data layer + admin server actions + auth guard
  i18n/                # en/ur dictionaries
```
