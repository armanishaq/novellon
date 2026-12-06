# Global Digital Library, Book Store & Self-Publishing SaaS — Master Architecture & Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a world-class SaaS platform that fuses Goodreads (community + discovery), Wattpad (serial self-publishing), and Kindle Direct Publishing (store + royalties) into one ultra-premium, 3D-animated reading experience for a global English + Urdu audience.

**Architecture:** A Next.js 15 (App Router, RSC) monolith-first application on Vercel, backed by PostgreSQL (Neon/Supabase) with Row Level Security, Drizzle ORM, Stripe for payments/subscriptions/Connect payouts, S3-compatible object storage for book files and covers, Meilisearch for instant catalog search, and a client-side 3D/motion layer (React Three Fiber + GSAP) that is fully lazy-loaded so content paints before WebGL ever mounts. Hexagonal boundaries: domain logic lives in `src/server/domain`, infrastructure (DB, Stripe, storage, search) behind ports in `src/server/infra`, so services can be extracted later without rewrites.

**Tech Stack:** TypeScript 5, Next.js 15, React 19, Tailwind CSS 4, React Three Fiber + drei + Three.js, GSAP + ScrollTrigger, Framer Motion (micro-interactions only), PostgreSQL 16 + Drizzle, Auth.js v5, Stripe (Checkout + Billing + Connect), Meilisearch, Cloudflare R2, Resend, Vitest + Playwright, Turborepo-ready single app (no monorepo until Phase 5).

**Spec:** This document is the master plan. Per the writing-plans scope rule, each phase below becomes its own detailed task-level plan before execution; this master plan locks the decisions no phase may reopen.

## Global Constraints

- Performance budget (hard gates, `performance` + `core-web-vitals` skills): LCP ≤ 2.0s, INP ≤ 200ms, CLS ≤ 0.05 on Moto G Power / 4G; initial JS ≤ 200KB gzip; the 3D bundle is a separate lazy chunk, never in the critical path; every animation targets 60fps using transform/opacity only.
- Accessibility & i18n: WCAG 2.2 AA; full Urdu support with `dir="rtl"` mirroring, Nastaliq font (Noto Nastaliq Urdu) for Urdu UI/reader, locale-prefixed routes `/en/...`, `/ur/...`; every 3D scene has a 2D poster fallback and respects `prefers-reduced-motion`.
- Money is `numeric(12,2)` in minor-unit-safe form; currency stored per row (`char(3)` ISO code). Never floats.
- All timestamps `timestamptz`, all internal PKs `bigint GENERATED ALWAYS AS IDENTITY`, every public-facing row also carries a `public_id uuid DEFAULT gen_random_uuid()` used in URLs (postgres-patterns conventions).
- Authorization is deny-by-default: Postgres RLS + application RBAC checks (saas-authorization) on every mutation; roles: `reader`, `author`, `moderator`, `admin`.
- SEO: every public book/author/category page is statically renderable, emits JSON-LD `Book`/`Offer`/`AggregateRating` (seo-schema), and is in the sitemap within 60s of publish.
- No production code is written before this plan is approved (user's Execution Step 1 gate).

## Review Focus

1. A free book's file URL leaking to non-buyers (signed-URL expiry, entitlement check order) — expected: file bytes are only ever served after an entitlement row check, URLs expire ≤ 15 min.
2. Urdu RTL layout breaking the reader page-flip direction and shelf scroll direction — expected: flip/scroll direction follows `dir`, verified in Playwright RTL snapshots.
3. Stripe webhook arriving twice or out of order — expected: idempotent handlers keyed on `stripe_event_id`, state machine rejects illegal transitions.
4. A 3D scene failing on a low-end phone (WebGL context loss / no WebGL) — expected: instant poster fallback, zero impact on reading or buying.
5. Royalty math on refunded or discounted sales — expected: royalties computed on net received amount, refunds reverse the royalty ledger entry, never negative balances.

---

## 1. System Architecture

```
                         ┌────────────────────────────┐
   Reader / Author ─────▶│  Next.js 15 (Vercel Edge + │
                         │  Node runtimes, RSC, i18n) │
                         └──────┬───────┬───────┬─────┘
                                │       │       │
              ┌─────────────────┘       │       └─────────────────┐
              ▼                         ▼                         ▼
     ┌────────────────┐       ┌──────────────────┐       ┌────────────────┐
     │ PostgreSQL 16  │       │ Meilisearch      │       │ Cloudflare R2  │
     │ + RLS + Drizzle│       │ catalog search   │       │ PDF/EPUB/covers│
     └──────┬─────────┘       └──────────────────┘       └────────────────┘
            │ webhooks / jobs (pg-boss on Postgres, SKIP LOCKED queues)
            ▼
     ┌────────────────┐       ┌──────────────────┐
     │ Stripe         │       │ Resend (email)   │
     │ Checkout·Billing│      │ transactional +  │
     │ Connect payouts│       │ author digests   │
     └────────────────┘       └──────────────────┘
```

**Request flow rules**
- Reads (catalog, book pages) are RSC + ISR (revalidate 60s), cached at the edge; personal data (shelves, progress, earnings) is dynamic RSC, never cached.
- Writes go through Route Handlers / Server Actions in `src/server/actions`, each wrapped by `withAuthz(role, resource)` and validated with Zod; no client ever talks to Postgres or Stripe directly.
- File delivery: API checks entitlement → returns 15-minute signed R2 URL → reader streams from R2. Bytes never pass through Next.js.
- Background work (EPUB parsing, cover thumbnailing, royalty aggregation, search indexing, sitemap refresh) runs on a Postgres-backed job queue using `FOR UPDATE SKIP LOCKED` (postgres-patterns queue pattern) — no Redis needed at this scale.
- Search indexing is event-driven: a DB trigger/outbox row enqueues an index job on book publish/update; Meilisearch is a read model, Postgres is the source of truth.

**Environments & deployment** (deployment-patterns): Vercel preview per PR → staging (Neon branch DB) → production; Drizzle migrations are expand-only, reversible, zero-downtime (database-migrations skill); Docker image kept as a portable fallback artifact.

## 2. 3D & Animation Component Plan

Design law (3d-website-architect): *3D with purpose, cinematic restraint, performance is a feature.* One hero scene, purposeful shelves, everything else is 2D with exquisite motion.

| Component | Tech | Behaviour | Fallback / Budget |
|---|---|---|---|
| `HeroScene` | R3F + drei | 5 floating hardcover books (procedural geometry + cover textures, no external models), soft shadows, environment lighting, mouse-tilt parallax (damped lerp), slow idle rotation | Static poster image + CSS gradient; mounts only after LCP, `dpr={[1, 1.75]}` |
| `Book3D` | R3F | Reusable book mesh: rounded spine, page block, cover texture from R2; hover → lifts + tilts toward cursor; click → camera dolly-in, book opens (cover rotates on hinge) and a glass preview card fades in | 2D cover card with the same interactions in 2D |
| `ShelfRail` | GSAP ScrollTrigger | Horizontal scroll-scrubbed shelves: "Trending Novels", "World History Classics", "Top Authors"; pinned section, staggered book entrances, progress-synced | Native horizontal scroll-snap rail (mobile + reduced-motion) |
| `PageTurnReader` | CSS 3D + Framer Motion | Realistic page-flip (rotateY on a hinged leaf, shadow gradient sweep), swipe + keyboard + click zones; direction mirrors in RTL | Simple fade/slide chapter transition |
| `PageTransitions` | GSAP + View Transitions API | Cinematic crossfade/scale when opening a book or switching tabs; shared-element cover morph from shelf → book page | Instant navigation |
| `MagneticButton`, `GlassToolbar`, `BookmarkRibbon`, `ProgressRing` | Framer Motion + SVG | Magnetic hover pull, glassmorphism floating reader toolbar, animated SVG ribbon on bookmark, animated progress ring/bar | Standard button/toolbar |
| Motion choreography | `choreograph` skill rules | Group scenes share one timeline: ≤ 3 moving groups per scene, stagger 40–80ms, exits faster than entrances, interruptible everywhere | `prefers-reduced-motion` disables scrub + parallax globally |

**60fps rules (60fps-animation):** animate transform/opacity only; no layout-thrash in scroll handlers (ScrollTrigger + rAF); WebGL canvases pause when off-screen (`frameloop="demand"` + IntersectionObserver); textures capped at 1024px, books share one geometry/material set (instancing-friendly); will-change used sparingly and removed after transitions.

## 3. Database Schema (PostgreSQL 16, Drizzle)

Conventions: PK `id bigint identity`; `public_id uuid`; `created_at/updated_at timestamptz`; soft delete via `deleted_at` where moderation requires it; money `numeric(12,2)` + `currency char(3)`; every FK indexed; composite indexes equality-columns first.

### Identity, tenancy & authorization
- `users` (id, public_id, email citext UNIQUE, password_hash, locale, created_at) — index: partial unique on email `WHERE deleted_at IS NULL`
- `profiles` (user_id PK/FK, display_name, avatar_url, bio, is_author bool)
- `roles` / `user_roles` (user_id, role, granted_by, granted_at) — RBAC source of truth (reader/author/moderator/admin)
- `author_payout_accounts` (user_id, stripe_connect_account_id, payouts_enabled bool)

### Catalog
- `categories` (id, slug UNIQUE, name_en, name_ur, parent_id) — World History, Fiction/Novels, Urdu Literature, English Literature, Biographies, Science, Classics (seeded)
- `books` (id, public_id, author_id FK, title, subtitle, description, language `en|ur|multi`, category_id, cover_url, price_type `free|paid|vip_only`, price numeric, currency, status `draft|in_review|published|suspended`, published_at, search_vector tsvector, rating_avg numeric(3,2), rating_count int, reads_count bigint)
  - Indexes: GIN(search_vector), (category_id, published_at DESC) composite, (author_id, status), partial on published `WHERE status='published'`
- `book_files` (book_id, format `pdf|epub`, r2_key, size_bytes, page_count, processing_status)
- `chapters` (book_id, position int, title, content_richtext jsonb, word_count, is_free_preview bool, UNIQUE(book_id, position)) — Wattpad-style serial publishing
- `tags` / `book_tags` (book_id, tag_id)

### Reading & community
- `shelves` (user_id, name, is_public) / `shelf_items` (shelf_id, book_id, added_at, UNIQUE(shelf_id, book_id))
- `reading_progress` (user_id, book_id, chapter_id, position_pct numeric(5,2), updated_at, UNIQUE(user_id, book_id))
- `bookmarks` (user_id, book_id, chapter_id, note)
- `ratings` (user_id, book_id, stars smallint CHECK 1–5, UNIQUE(user_id, book_id)) — trigger maintains `books.rating_avg/count`
- `reviews` (user_id, book_id, body, moderation_status)
- `chapter_comments` (user_id, chapter_id, parent_id, body, moderation_status, created_at) — index (chapter_id, created_at)
- `follows` (follower_id, author_id, UNIQUE pair)

### Commerce (Stripe-backed)
- `entitlements` (user_id, book_id, source `purchase|subscription|free_claim`, granted_at, revoked_at, UNIQUE(user_id, book_id) WHERE revoked_at IS NULL) — the single gate for all reading access beyond previews
- `orders` (id, public_id, user_id, stripe_checkout_session_id UNIQUE, status `pending|paid|refunded|failed`, total numeric, currency)
- `order_items` (order_id, book_id, price_at_purchase, author_share_pct)
- `subscriptions` (user_id, stripe_subscription_id UNIQUE, plan `vip_monthly|vip_yearly`, status, current_period_end) — VIP unlocks `vip_only` + subscription-included books
- `royalty_ledger` (id, author_id, order_item_id, subscription_pool_ref, gross, platform_fee, author_amount, currency, status `pending|available|paid_out`, available_at) — append-only; refunds insert reversing rows
- `payouts` (author_id, stripe_transfer_id, amount, currency, status)
- `webhook_events` (stripe_event_id UNIQUE, type, processed_at) — idempotency log

### Platform
- `moderation_reports` (reporter_id, target_type, target_id, reason, status, handled_by)
- `job_queue` (id, kind, payload jsonb, status, run_at, locked_at) — GIN(payload) where needed; workers use SKIP LOCKED
- `outbox_events` (aggregate, event_type, payload jsonb, published_at) — drives search indexing + sitemap refresh

**RLS sketch:** RLS enabled on user-owned tables (`shelves`, `reading_progress`, `bookmarks`, `entitlements`, `royalty_ledger`…); policies use the optimized wrapped-select pattern, e.g. `USING ((SELECT current_setting('app.user_id', true)::bigint) = user_id)`, with the app setting `app.user_id` per transaction. Public catalog tables are readable by all when `status='published'`; writes restricted to owner author or admin role.

## 4. Folder Structure

```
global-digital-library/
├─ docs/superpowers/plans/            # this plan + one detailed plan per phase
├─ public/                            # fonts (Noto Nastaliq Urdu, display serif), poster fallbacks
├─ src/
│  ├─ app/
│  │  ├─ [locale]/                    # /en, /ur route trees (RTL mirrors from locale)
│  │  │  ├─ (marketing)/              # landing with HeroScene, shelves, pricing
│  │  │  ├─ library/                  # catalog browse, category pages, search
│  │  │  ├─ book/[publicId]/          # book detail, reviews, buy/read CTAs
│  │  │  ├─ read/[publicId]/[chapter]# E-Reader (immersive, chrome-light layout)
│  │  │  ├─ author/                   # Author Studio: dashboard, editor, earnings
│  │  │  ├─ shelf/                    # my bookshelves, progress, bookmarks
│  │  │  ├─ vip/                      # subscription plans + Stripe Billing portal
│  │  │  └─ admin/                    # moderation panel (role-gated)
│  │  └─ api/                         # route handlers: stripe/webhook, files/sign,
│  │                                 # search, uploads — thin, delegate to server/
│  ├─ components/
│  │  ├─ three/                       # HeroScene, Book3D, ShelfScene (lazy, client-only)
│  │  ├─ motion/                      # ShelfRail, PageTransitions, MagneticButton, reveals
│  │  ├─ reader/                      # PageTurnReader, GlassToolbar, BookmarkRibbon, ProgressBar
│  │  ├─ catalog/                     # BookCard, Filters, SearchBox, RatingStars
│  │  ├─ studio/                      # ChapterEditor, CoverMockup3D, PricingForm, EarningsChart
│  │  └─ ui/                          # glass surfaces, buttons, inputs (design system)
│  ├─ server/
│  │  ├─ domain/                      # pure domain: entitlements, royalties, pricing, rbac
│  │  ├─ infra/                       # db (Drizzle), stripe, r2, meilisearch, mail, jobs
│  │  ├─ actions/                     # server actions per feature (thin adapters)
│  │  └─ authz.ts                     # withAuthz(role, resource) guard + RLS session setter
│  ├─ db/
│  │  ├─ schema/                      # one file per aggregate (users, catalog, commerce…)
│  │  ├─ migrations/                  # Drizzle migrations, expand-only
│  │  └─ seed.ts                      # categories + demo catalog (history, novels, classics)
│  ├─ i18n/                           # en.json, ur.json, rtl helpers
│  ├─ lib/                            # seo (JSON-LD builders), format, analytics
│  └─ styles/                         # Tailwind 4 theme, fonts, glass utilities
├─ tests/                             # vitest unit/domain + playwright e2e (incl. RTL, reader, checkout)
└─ package.json / next.config.ts / drizzle.config.ts / docker-compose.yml (local PG + Meilisearch)
```

## 5. API Surface (api-design conventions)

REST-ish route handlers, cursor pagination everywhere (`?cursor=&limit=`, never OFFSET), versioned under `/api/v1`, Zod-validated, consistent error envelope `{ error: { code, message } }`:

- Catalog: `GET /books` (filters: category, language, price_type, sort), `GET /books/:publicId`, `GET /search?q=` (Meilisearch proxy), `GET /categories`
- Reading: `GET /read/:bookId/chapters/:n` (entitlement-checked), `POST /progress`, `POST /bookmarks`
- Community: `POST /ratings`, `POST /reviews`, `POST /chapters/:id/comments`, `POST /follows`
- Studio: `POST /studio/books`, `PUT /studio/books/:id`, `POST /studio/books/:id/chapters`, `POST /studio/uploads/sign` (direct-to-R2), `GET /studio/earnings`
- Commerce: `POST /checkout/book/:id`, `POST /checkout/vip`, `POST /billing/portal`, `POST /api/stripe/webhook` (raw body, signature-verified, idempotent)
- Admin: `GET /admin/moderation`, `POST /admin/moderation/:id/resolve`, `POST /admin/books/:id/suspend`

## 6. SEO Plan (seo-schema + seo-technical)

- Per-book JSON-LD: `Book` (name, author `Person`, isbn where present, inLanguage en/ur, `offers` with price/currency/availability, `aggregateRating` once ≥ 5 ratings), `BreadcrumbList`, `WebSite` + `SearchAction` on home.
- ISR book/category/author pages, canonical + hreflang en/ur, dynamic sitemap from `outbox_events`, OG images generated from cover art.
- Urdu content indexed as first-class: correct `lang`/`dir` attributes, Nastaliq rendering in OG images.

## 7. Phased Execution (each phase = its own detailed writing-plans document before coding)

- **Phase 0 — Foundation:** repo scaffold, Docker local stack, Drizzle schema + migrations for all tables above, Auth.js + RBAC + RLS policies, design system (glass UI, fonts, i18n/RTL shell). *Exit test:* register/login, role assignment, RLS isolation test passes.
- **Phase 1 — Catalog & Reader (MVP core):** categories + seed catalog, browse/search (Meilisearch), book pages + JSON-LD, chapter reader with page-flip, progress + bookmarks, free books end-to-end. *Exit test:* a reader can find, open, flip through, and resume a free Urdu and a free English book at 60fps on mobile.
- **Phase 2 — The 3D Experience:** HeroScene + Book3D, GSAP ShelfRails, page transitions, micro-interaction polish pass. *Exit test:* performance budgets verified in CI (Lighthouse + WebGL fallback test); Awwwards-bar design review against the 3d-website-architect checklist.
- **Phase 3 — Author Studio:** author onboarding + Connect, book/chapter creation (rich editor + PDF/EPUB upload pipeline), 3D cover mockup preview, pricing models, submit-for-review flow. *Exit test:* an author publishes a chaptered book that appears in the catalog after moderation approval.
- **Phase 4 — Commerce:** Stripe Checkout (one-time), VIP Billing subscriptions, entitlements, royalty ledger + author earnings dashboard, Connect payouts, refund reversal. *Exit test:* full money loop in Stripe test mode — buy → read → royalty accrues → payout — plus webhook idempotency tests.
- **Phase 5 — Community & Admin:** shelves sharing, ratings/reviews, chapter comments, follows, moderation panel + reports, email digests. *Exit test:* moderation flow end-to-end; community features behind the same authz/RLS rules.
- **Phase 6 — Scale & Polish:** SEO hardening (sitemap freshness, hreflang audit), performance audit (web-quality-audit skill), load test on search + reader, analytics/KPI dashboard (reads, conversion, royalty totals).

## 8. What This Plan Deliberately Defers

Native mobile apps (Expo skills are installed when there's traction), audiobooks, social graph beyond follows, multi-currency pricing beyond per-book currency, print-on-demand. Each is an additive phase, not a re-architecture — the schema and hexagonal boundaries already leave room for them.

---

## REVISION v2 — Simplified Business Model (2026-12-06, supersedes commerce/studio sections above)

Arman's decisions, which override everything conflicting above:

1. **100% Admin-Only Publishing.** There is NO Author Studio, NO public registration, NO Stripe, NO royalties. The only authenticated user is the Super Admin (Arman), who manages Books, Chapters, Authors, and Categories from the Admin Panel. `authors` becomes a catalog entity (name, bio, photo) managed by the admin — not a user account.
2. **WhatsApp Author Onboarding.** A "Publish With Us" page + floating WhatsApp button. The submission form (Author Name, Book Title, Genre, Language, Synopsis) generates a pre-filled WhatsApp message to the admin's number from env `NEXT_PUBLIC_ADMIN_WHATSAPP` and opens `wa.me/<number>?text=<encoded>`. No submission database, no upload pipeline.
3. **Free / Open Reading.** Everything is free. No paywalls, no entitlements. Readers browse, read in the 3D page-flip E-Reader (Urdu RTL + English LTR), bookmark (stored client-side in localStorage — no reader accounts), and leave star ratings/reviews (anonymous, optional display name, admin-moderated).

### Schema v2 (replaces Section 3 commerce group entirely)

REMOVED tables: `orders`, `order_items`, `subscriptions`, `royalty_ledger`, `payouts`, `entitlements`, `author_payout_accounts`, `user_roles`/`profiles`/`follows`/`shelves`/`reading_progress`/`bookmarks` (reader state is client-side), `webhook_events`. REMOVED from `books`: `price_type`, `price`, `currency`. REMOVED dependencies: Stripe entirely.

KEPT/CHANGED tables:
- `admins` (id, email citext UNIQUE, password_hash, created_at) — seeded from env; the only auth principal. (Replaces `users`.)
- `authors` (id, public_id, name, slug UNIQUE, bio, photo_url, language, created_at)
- `categories` (id, slug UNIQUE, name_en, name_ur, parent_id)
- `books` (id, public_id, author_id FK→authors, category_id FK, title, subtitle, description, language `en|ur|multi`, cover_url, status `draft|published|archived`, is_featured bool, published_at, search_vector tsvector, rating_avg numeric(3,2), rating_count int, reads_count bigint) — indexes as before minus commerce ones
- `chapters` (book_id, position, title, content jsonb, word_count, UNIQUE(book_id, position))
- `tags` / `book_tags`
- `ratings` (book_id, stars 1–5, visitor_hash, UNIQUE(book_id, visitor_hash)) — anonymous, one per visitor fingerprint; trigger maintains rating_avg/count
- `reviews` (book_id, display_name, body, stars, moderation_status `pending|approved|rejected`, created_at)
- `moderation_reports` (target_type, target_id, reason, status) — for review/report handling in Admin Panel
- `job_queue`, `outbox_events` — unchanged (indexing, sitemap)

Auth: Auth.js v5 credentials provider against `admins`, env-seeded (`ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`). All `/admin/*` routes and every mutating server action require the admin session. Public site needs no session at all. RLS now only guards service-role mistakes on catalog writes; public reads are open by design.

**Hosting (2026-12-06):** GitHub → Cloudflare Pages (custom domain later). Database: **Supabase Postgres** (chosen by Arman; DATABASE_URL = Supabase pooler connection string; Hyperdrive/Neon documented only as alternatives), book files/covers on Cloudflare R2. Project ships with wrangler.toml + DEPLOYMENT.md covering the full workflow and env vars.

**Brand (2026-12-06):** The platform's official name is **Novellon** — used in header, hero, footer, and all SEO metadata (title template, OG, JSON-LD WebSite). Footer credit: "Founded by Arman Ishaq — Founder & Author". Founder: Arman Ishaq, developer & novelist.

### Phase plan v2

- **Phase 0+1 (STARTED 2026-12-06):** scaffold, design system + i18n/RTL shell, Drizzle schema v2 + migrations + seed (categories, authors, demo books/chapters), Super Admin auth + Admin Panel CRUD (books, chapters, authors, categories), 3D Hero (5 interactive floating books), Library Catalog (browse/filter/search, book detail + JSON-LD), Publish With Us page + floating WhatsApp button/form.
- **Phase 2:** E-Reader (page-flip, RTL/LTR, themes, progress, localStorage bookmarks), GSAP horizontal shelves, page transitions, ratings/reviews UI + moderation.
- **Phase 3:** SEO hardening, performance audit, deployment to Vercel.
