import type { Locale } from "@/lib/types";

export const locales: Locale[] = ["en", "ur"];
export const defaultLocale: Locale = "en";

export function isLocale(value: string): value is Locale {
  return (locales as string[]).includes(value);
}

export function dirFor(locale: Locale): "ltr" | "rtl" {
  return locale === "ur" ? "rtl" : "ltr";
}

export interface Dictionary {
  brand: string;
  tagline: string;
  nav: { home: string; library: string; publish: string; admin: string; shelf: string };
  hero: {
    eyebrow: string;
    titleA: string;
    titleB: string;
    subtitle: string;
    ctaBrowse: string;
    ctaPublish: string;
  };
  sections: {
    featured: string;
    featuredSub: string;
    trending: string;
    trendingSub: string;
    categories: string;
    categoriesSub: string;
    allBooks: string;
    historyClassics: string;
    historyClassicsSub: string;
    topAuthors: string;
    topAuthorsSub: string;
  };
  reader: {
    contents: string;
    theme: string;
    themeLight: string;
    themeSepia: string;
    themeDark: string;
    fontSize: string;
    bookmark: string;
    bookmarked: string;
    pageOf: string;
    previous: string;
    next: string;
    prevChapter: string;
    nextChapter: string;
    endOfBook: string;
    progress: string;
  };
  shelf: {
    title: string;
    subtitle: string;
    continueReading: string;
    resume: string;
    bookmarks: string;
    noBookmarks: string;
    noProgress: string;
    remove: string;
    page: string;
    openBook: string;
    books: string;
  };
  reviews: {
    rateBook: string;
    yourRating: string;
    thanksRating: string;
    writeReview: string;
    nameOptional: string;
    bodyPlaceholder: string;
    submit: string;
    pendingNote: string;
    yourPending: string;
    title: string;
    noReviews: string;
    anonymous: string;
  };
  book: {
    readNow: string;
    chapters: string;
    chapter: string;
    by: string;
    ratings: string;
    reads: string;
    backToLibrary: string;
    aboutBook: string;
  };
  library: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allCategories: string;
    allLanguages: string;
    english: string;
    urdu: string;
    bilingual: string;
    noResults: string;
  };
  publish: {
    title: string;
    subtitle: string;
    authorName: string;
    bookTitle: string;
    genre: string;
    language: string;
    synopsis: string;
    submit: string;
    note: string;
  };
  footer: {
    foundedBy: string;
    rights: string;
    blurb: string;
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  en: {
    brand: "Novellon",
    tagline: "The World-Class Digital Library",
    nav: { home: "Home", library: "Library", publish: "Publish With Us", admin: "Admin", shelf: "My Shelf" },
    hero: {
      eyebrow: "A global library & bookstore — free to read, forever",
      titleA: "Every great story,",
      titleB: "one luminous shelf.",
      subtitle:
        "Novellon is a world-class digital library of world history, novels and literature in English and Urdu — hand-published, beautifully bound in light, and open to every reader on Earth.",
      ctaBrowse: "Browse the Library",
      ctaPublish: "Publish With Us",
    },
    sections: {
      featured: "Featured on the Shelf",
      featuredSub: "Five books, floating in the hero — touch one to bring it closer.",
      trending: "Trending Now",
      trendingSub: "The founder's flagship novels, and what the world is reading this week.",
      categories: "Browse by Category",
      categoriesSub: "Seven halls of the library, from world history to the classics.",
      allBooks: "From the Catalog",
      historyClassics: "World History Classics",
      historyClassicsSub: "Empires, rivers and revolutions — the past, beautifully told.",
      topAuthors: "Top Authors",
      topAuthorsSub: "The voices on Novellon's shelves, from its founder to the masters.",
    },
    reader: {
      contents: "Contents",
      theme: "Theme",
      themeLight: "Light",
      themeSepia: "Royal Sepia / Library Gold",
      themeDark: "Dark",
      fontSize: "Text size",
      bookmark: "Bookmark this page",
      bookmarked: "Bookmarked",
      pageOf: "Page {page} of {total}",
      previous: "Previous",
      next: "Next",
      prevChapter: "Previous chapter",
      nextChapter: "Next chapter",
      endOfBook: "You have reached the end of this book.",
      progress: "Reading progress",
    },
    shelf: {
      title: "My Shelf",
      subtitle: "Your bookmarks and reading progress live in this browser — no account needed.",
      continueReading: "Continue Reading",
      resume: "Resume",
      bookmarks: "Bookmarks",
      noBookmarks: "No bookmarks yet. Tap the ribbon while reading to mark a page.",
      noProgress: "Books you start reading will appear here.",
      remove: "Remove",
      page: "Page",
      openBook: "Open book",
      books: "books on Novellon",
    },
    reviews: {
      rateBook: "Rate this book",
      yourRating: "Your rating",
      thanksRating: "Thanks for rating!",
      writeReview: "Write a review",
      nameOptional: "Your name (optional)",
      bodyPlaceholder: "What did this book mean to you?",
      submit: "Submit review",
      pendingNote: "Reviews appear publicly after a quick moderation check by the founder.",
      yourPending: "Your review is awaiting moderation",
      title: "Reader Reviews",
      noReviews: "No reviews yet — be the first to share your thoughts.",
      anonymous: "Anonymous reader",
    },
    book: {
      readNow: "Start Reading",
      chapters: "Chapters",
      chapter: "Chapter",
      by: "by",
      ratings: "ratings",
      reads: "reads",
      backToLibrary: "Back to Library",
      aboutBook: "About this book",
    },
    library: {
      title: "The Library",
      subtitle: "Every book on Novellon is free to read. Filter by hall, language, or search the shelves.",
      searchPlaceholder: "Search titles, authors…",
      allCategories: "All Categories",
      allLanguages: "All Languages",
      english: "English",
      urdu: "Urdu",
      bilingual: "Bilingual",
      noResults: "No books match your search — try another shelf.",
    },
    publish: {
      title: "Publish With Us",
      subtitle:
        "Are you an author or novelist? Send your book's details and our founder will reply personally on WhatsApp. Novellon publishes a small, carefully chosen catalog in English and Urdu.",
      authorName: "Author Name",
      bookTitle: "Book Title",
      genre: "Genre",
      language: "Language",
      synopsis: "Synopsis",
      submit: "Send via WhatsApp",
      note: "Submitting opens WhatsApp with your message pre-filled — just press send.",
    },
    footer: {
      foundedBy: "Founded by Arman Ishaq — Founder & Author",
      rights: "All books are free to read.",
      blurb: "A global digital library & bookstore for English and Urdu literature.",
    },
  },
  ur: {
    brand: "Novellon",
    tagline: "عالمی ڈیجیٹل لائبریری",
    nav: { home: "ہوم", library: "لائبریری", publish: "ہمارے ساتھ شائع کریں", admin: "ایڈمن", shelf: "میری شیلف" },
    hero: {
      eyebrow: "ایک عالمی لائبریری و کتاب گھر — پڑھنا ہمیشہ مفت",
      titleA: "ہر عظیم کہانی،",
      titleB: "ایک روشن شیلف پر۔",
      subtitle:
        "Novellon عالمی تاریخ، ناولوں اور انگریزی و اردو ادب کی عالمی معیار کی ڈیجیٹل لائبریری ہے — ہر قاری کے لیے کھلی اور مکمل مفت۔",
      ctaBrowse: "لائبریری دیکھیں",
      ctaPublish: "ہمارے ساتھ شائع کریں",
    },
    sections: {
      featured: "نمایاں کتابیں",
      featuredSub: "پانچ کتابیں ہوا میں تیر رہی ہیں — کسی ایک کو چھو کر قریب لائیں۔",
      trending: "مقبول ترین",
      trendingSub: "بانی کے نمایاں ناول، اور اس ہفتے دنیا کیا پڑھ رہی ہے۔",
      categories: "زمرے کے مطابق دیکھیں",
      categoriesSub: "لائبریری کے سات ہال — عالمی تاریخ سے کلاسیکی ادب تک۔",
      allBooks: "کیٹلاگ سے",
      historyClassics: "عالمی تاریخ کے شاہکار",
      historyClassicsSub: "سلطنتیں، دریا اور انقلاب — ماضی کی خوبصورت داستانیں۔",
      topAuthors: "نمایاں مصنفین",
      topAuthorsSub: "Novellon کے مصنفین — بانی سے لے کر عظیم اساتذہ تک۔",
    },
    reader: {
      contents: "فہرست ابواب",
      theme: "تھیم",
      themeLight: "روشن",
      themeSepia: "Royal Sepia / Library Gold",
      themeDark: "تاریک",
      fontSize: "حروف کا سائز",
      bookmark: "اس صفحے کو نشان زد کریں",
      bookmarked: "نشان زد ہے",
      pageOf: "صفحہ {page} از {total}",
      previous: "پچھلا",
      next: "اگلا",
      prevChapter: "پچھلا باب",
      nextChapter: "اگلا باب",
      endOfBook: "آپ اس کتاب کے آخر تک پہنچ گئے ہیں۔",
      progress: "مطالعے کی پیشرفت",
    },
    shelf: {
      title: "میری شیلف",
      subtitle: "آپ کے نشانات اور مطالعے کی پیشرفت اسی براؤزر میں محفوظ رہتی ہے — اکاؤنٹ کی ضرورت نہیں۔",
      continueReading: "مطالعہ جاری رکھیں",
      resume: "جاری رکھیں",
      bookmarks: "نشانات",
      noBookmarks: "ابھی کوئی نشان نہیں۔ پڑھتے ہوئے ربن کو چھو کر صفحہ نشان زد کریں۔",
      noProgress: "جو کتابیں آپ پڑھنا شروع کریں گے وہ یہاں نظر آئیں گی۔",
      remove: "ہٹائیں",
      page: "صفحہ",
      openBook: "کتاب کھولیں",
      books: "Novellon پر کتابیں",
    },
    reviews: {
      rateBook: "اس کتاب کی درجہ بندی کریں",
      yourRating: "آپ کی درجہ بندی",
      thanksRating: "درجہ بندی کا شکریہ!",
      writeReview: "تبصرہ لکھیں",
      nameOptional: "آپ کا نام (اختیاری)",
      bodyPlaceholder: "اس کتاب نے آپ کو کیا محسوس کرایا؟",
      submit: "تبصرہ بھیجیں",
      pendingNote: "تبصرے بانی کی مختصر جانچ کے بعد عوامی طور پر نظر آتے ہیں۔",
      yourPending: "آپ کا تبصرہ جانچ کا منتظر ہے",
      title: "قارئین کے تبصرے",
      noReviews: "ابھی کوئی تبصرہ نہیں — سب سے پہلے اپنی رائے دیں۔",
      anonymous: "گمنام قاری",
    },
    book: {
      readNow: "پڑھنا شروع کریں",
      chapters: "ابواب",
      chapter: "باب",
      by: "از",
      ratings: "درجہ بندیاں",
      reads: "مطالعے",
      backToLibrary: "لائبریری کی طرف واپس",
      aboutBook: "اس کتاب کے بارے میں",
    },
    library: {
      title: "لائبریری",
      subtitle: "Novellon کی ہر کتاب پڑھنے کے لیے مفت ہے۔ ہال، زبان یا تلاش کے ذریعے کتاب ڈھونڈیں۔",
      searchPlaceholder: "عنوان یا مصنف تلاش کریں…",
      allCategories: "تمام زمرے",
      allLanguages: "تمام زبانیں",
      english: "انگریزی",
      urdu: "اردو",
      bilingual: "دو لسانی",
      noResults: "کوئی کتاب نہیں ملی — کوئی اور شیلف آزمائیں۔",
    },
    publish: {
      title: "ہمارے ساتھ شائع کریں",
      subtitle:
        "کیا آپ مصنف یا ناول نگار ہیں؟ اپنی کتاب کی تفصیلات بھیجیں، ہمارے بانی واٹس ایپ پر خود جواب دیں گے۔ Novellon انگریزی اور اردو میں منتخب کتابیں شائع کرتا ہے۔",
      authorName: "مصنف کا نام",
      bookTitle: "کتاب کا عنوان",
      genre: "صنف",
      language: "زبان",
      synopsis: "خلاصہ",
      submit: "واٹس ایپ سے بھیجیں",
      note: "جمع کرانے سے واٹس ایپ آپ کے پیغام کے ساتھ کھل جائے گا — بس بھیج دیں۔",
    },
    footer: {
      foundedBy: "بانی: ارمان اسحاق — بانی و مصنف",
      rights: "تمام کتابیں پڑھنے کے لیے مفت ہیں۔",
      blurb: "انگریزی اور اردو ادب کے لیے ایک عالمی ڈیجیٹل لائبریری و کتاب گھر۔",
    },
  },
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
