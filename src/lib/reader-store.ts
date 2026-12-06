/**
 * Everything a visitor keeps lives in this browser (business model v2:
 * no reader accounts). Keys are namespaced `novellon:*`.
 *
 * - visitor id: stable anonymous id; the server hashes it into
 *   `ratings.visitor_hash` so one visitor = one rating per book.
 * - ratings / reviews: in no-DB mode these are the system of record on the
 *   client (reviews stay "pending" locally — see README Phase 2 notes).
 * - bookmarks / progress: always client-side, in both modes.
 */

export interface BookmarkEntry {
  bookId: string;
  bookTitle: string;
  chapter: number;
  chapterTitle: string;
  page: number; // 0-based page within the chapter
  createdAt: number;
}

export interface ProgressEntry {
  bookId: string;
  bookTitle: string;
  chapter: number;
  page: number;
  /** 0..1 across the whole book */
  fraction: number;
  updatedAt: number;
}

export interface LocalReview {
  bookId: string;
  name: string | null;
  stars: number | null;
  body: string;
  createdAt: number;
  status: "pending";
}

const K = {
  visitor: "novellon:visitor-id",
  ratings: "novellon:ratings",
  reviews: "novellon:my-reviews",
  bookmarks: "novellon:bookmarks",
  progress: "novellon:progress",
  readerPrefs: "novellon:reader-prefs",
} as const;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full / private mode — non-fatal */
  }
}

export function getVisitorId(): string {
  try {
    let id = window.localStorage.getItem(K.visitor);
    if (!id) {
      id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `v-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
      window.localStorage.setItem(K.visitor, id);
    }
    return id;
  } catch {
    return "anonymous";
  }
}

/* ------------------------------ ratings ------------------------------ */

export function getMyRatings(): Record<string, number> {
  return read<Record<string, number>>(K.ratings, {});
}

export function getMyRating(bookId: string): number | null {
  return getMyRatings()[bookId] ?? null;
}

export function setMyRating(bookId: string, stars: number): void {
  const all = getMyRatings();
  all[bookId] = stars;
  write(K.ratings, all);
}

/* ------------------------------ reviews ------------------------------ */

export function getMyReviews(bookId?: string): LocalReview[] {
  const all = read<LocalReview[]>(K.reviews, []);
  return bookId ? all.filter((r) => r.bookId === bookId) : all;
}

export function addMyReview(r: LocalReview): void {
  write(K.reviews, [r, ...getMyReviews()]);
}

/* ----------------------------- bookmarks ----------------------------- */

export function getBookmarks(): BookmarkEntry[] {
  return read<BookmarkEntry[]>(K.bookmarks, []).sort((a, b) => b.createdAt - a.createdAt);
}

export function findBookmark(bookId: string, chapter: number, page: number): boolean {
  return getBookmarks().some(
    (b) => b.bookId === bookId && b.chapter === chapter && b.page === page,
  );
}

/** Toggle: returns true when the bookmark now exists. */
export function toggleBookmark(entry: Omit<BookmarkEntry, "createdAt">): boolean {
  const all = getBookmarks();
  const exists = all.some(
    (b) => b.bookId === entry.bookId && b.chapter === entry.chapter && b.page === entry.page,
  );
  const next = exists
    ? all.filter(
        (b) =>
          !(b.bookId === entry.bookId && b.chapter === entry.chapter && b.page === entry.page),
      )
    : [{ ...entry, createdAt: Date.now() }, ...all];
  write(K.bookmarks, next);
  return !exists;
}

export function removeBookmark(bookId: string, chapter: number, page: number): void {
  write(
    K.bookmarks,
    getBookmarks().filter(
      (b) => !(b.bookId === bookId && b.chapter === chapter && b.page === page),
    ),
  );
}

/* ----------------------------- progress ------------------------------ */

export function getProgressMap(): Record<string, ProgressEntry> {
  return read<Record<string, ProgressEntry>>(K.progress, {});
}

export function setProgress(entry: ProgressEntry): void {
  const all = getProgressMap();
  all[entry.bookId] = entry;
  write(K.progress, all);
}

export function getLastRead(): ProgressEntry | null {
  const all = Object.values(getProgressMap());
  if (!all.length) return null;
  return all.sort((a, b) => b.updatedAt - a.updatedAt)[0];
}

/* --------------------------- reader prefs ---------------------------- */

export interface ReaderPrefs {
  fontStep: number;
}

export function getReaderPrefs(): ReaderPrefs {
  return read<ReaderPrefs>(K.readerPrefs, { fontStep: 1 });
}

export function setReaderPrefs(p: ReaderPrefs): void {
  write(K.readerPrefs, p);
}
