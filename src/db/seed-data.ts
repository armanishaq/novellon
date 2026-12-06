import type { AuthorData, BookData, CategoryData } from "@/lib/types";

/**
 * Bundled seed catalog. Used by:
 *  - src/db/seed.ts to populate a real Postgres database, and
 *  - src/server/data.ts as the no-database fallback so the site always runs.
 */

export const seedCategories: CategoryData[] = [
  { slug: "world-history", nameEn: "World History", nameUr: "عالمی تاریخ" },
  { slug: "fiction-novels", nameEn: "Fiction & Novels", nameUr: "فکشن اور ناول" },
  { slug: "urdu-literature", nameEn: "Urdu Literature", nameUr: "اردو ادب" },
  { slug: "english-literature", nameEn: "English Literature", nameUr: "انگریزی ادب" },
  { slug: "biographies", nameEn: "Biographies", nameUr: "سوانح حیات" },
  { slug: "science", nameEn: "Science", nameUr: "سائنس" },
  { slug: "classics", nameEn: "Classics", nameUr: "کلاسیکی ادب" },
];

export const seedAuthors: AuthorData[] = [
  {
    slug: "arman-ishaq",
    name: "Arman Ishaq",
    bio: "Arman Ishaq is a software developer and novelist writing between two languages and two worlds — the logic of code and the music of story. His fiction moves between the quiet streets of Punjab and the vast observatories of the imagination, in English and in Urdu.",
    language: "multi",
  },
  {
    slug: "ibn-khaldun",
    name: "Ibn Khaldun",
    bio: "Ibn Khaldun (1332–1406), historian and philosopher of Tunis, is regarded as a founder of historiography and sociology. His Muqaddimah reshaped how civilizations understand their own rise and fall.",
    language: "multi",
  },
  {
    slug: "saadat-hasan-manto",
    name: "Saadat Hasan Manto",
    bio: "Saadat Hasan Manto (1912–1955) wrote some of the most fearless short stories in Urdu literature — unflinching portraits of Partition, desire, and the lives of those history preferred to forget.",
    language: "ur",
  },
  {
    slug: "jane-austen",
    name: "Jane Austen",
    bio: "Jane Austen (1775–1817) wrote six major novels of manners whose wit, irony, and psychological precision made her one of the most beloved authors in English literature.",
    language: "en",
  },
  {
    slug: "elena-marsh",
    name: "Dr. Elena Marsh",
    bio: "Dr. Elena Marsh is an astrophysicist and science writer whose work translates deep-space research into stories anyone can hold. She writes the 'Star Atlas' series of popular astronomy books.",
    language: "en",
  },
];

export const seedBooks: BookData[] = [
  {
    publicId: "amanat-e-noor",
    title: "اَمانتِ نور",
    subtitle: "Amanat-e-Noor — ناول",
    description:
      "A deeply emotional tale of sacred trust (amanat), sacrifice, and timeless romance that begins in a quiet, picturesque village in Pakistan and unfolds across a transformative journey to Turkey.",
    language: "ur",
    authorSlug: "arman-ishaq",
    authorName: "ارمان اسحاق",
    categorySlug: "fiction-novels",
    status: "published",
    isFeatured: true,
    editionGroup: "amanat-e-noor",
    publishedAt: "2026-03-08",
    ratingAvg: 5.0,
    ratingCount: 264,
    readsCount: 31540,
    chapters: [
      {
        position: 1,
        title: "باب اول: گاؤں کی آخری شام",
        paragraphs: [
          "چک نمبر چھتیس کی شامیں ہمیشہ سے ایسی ہی تھیں — سرسوں کے کھیتوں پر سنہرا غبار، کچے صحنوں میں اُٹھتا ہوا دھواں، اور مسجد کے مینار سے آتی ہوئی وہ اذان جو پورے گاؤں کو ایک ہی سُر میں باندھ دیتی تھی۔ ریان اسی شام اپنے دادا کی چارپائی کے پاس بیٹھا تھا جب انہوں نے کانپتے ہاتھوں سے وہ لکڑی کا چھوٹا سا صندوقچہ اس کی طرف بڑھایا۔",
          "'یہ امانت ہے، بیٹا،' دادا نے کہا، اور ان کی آواز میں وہ وزن تھا جو صرف آخری باتوں میں ہوتا ہے۔ 'یہ میری نہیں، تمہاری بھی نہیں۔ یہ اس کی ہے جس کا نام اس کے اندر بند ہے۔ وعدہ کرو کہ یہ اس تک پہنچے گی — چاہے راستہ تمہیں دنیا کے اس پار ہی کیوں نہ لے جائے۔'",
          "اسی لمحے صحن کے دروازے پر نور آ کھڑی ہوئی — ہاتھ میں دادا کی دوا، آنکھوں میں وہ سوال جو اس نے کبھی زبان پر نہیں لایا تھا۔ ریان نے صندوقچہ سینے سے لگایا اور جان گیا کہ اس شام کے بعد اس کی زندگی کبھی پہلے جیسی نہیں رہے گی۔ بعض امانتیں چیزیں نہیں ہوتیں؛ وہ انسان کی پوری تقدیر ہوتی ہیں۔",
        ],
      },
      {
        position: 2,
        title: "باب دوم: وعدہ",
        paragraphs: [
          "دادا کے انتقال کے بعد گاؤں میں ہر شخص ریان سے ایک ہی بات کہتا تھا: صندوقچہ بیچ دو، قرض اتار دو، زندگی آسان کر لو۔ مگر ریان جب بھی اسے کھولنے کا سوچتا، اسے دادا کی آنکھیں یاد آ جاتیں — وہ آنکھیں جنہوں نے ستر سال تک کسی سے جھوٹ نہیں بولا تھا۔",
          "نور نے اس سے صرف ایک سوال پوچھا تھا: 'اگر راستہ لمبا ہوا تو؟' ریان نے کہا تھا: 'تو وعدہ بھی لمبا ہو جائے گا۔' نور مسکرائی تھی، مگر اس مسکراہٹ کے پیچھے وہ قربانی چھپی تھی جس کا ذکر دونوں میں سے کسی نے نہیں کیا — کیونکہ جانے والا وہ تھا، اور انتظار کرنے والی وہ۔",
          "اس رات ریان نے صندوقچے کو کپڑے میں لپیٹا، ماں کے قدموں میں سر رکھا، اور فجر سے پہلے گھر سے نکل آیا۔ پیچھے گاؤں سو رہا تھا؛ آگے ایک ایسا سفر تھا جس کا نقشہ صرف ایک پتے پر ختم ہوتا تھا: استنبول، ترکی۔",
        ],
      },
      {
        position: 3,
        title: "باب سوم: سفر کا آغاز",
        paragraphs: [
          "لاہور سے ٹرین، پھر سرحدوں کے پار لمبی سڑکیں — ریان ہر پڑاؤ پر صندوقچے کو اس طرح تھامے رکھتا جیسے کسی سوئے ہوئے بچے کو تھاما جاتا ہے۔ راستے میں اسے مسافر ملے، کہانیاں ملیں، اور ہر کہانی میں اسے اپنے وعدے کی ایک نئی صورت نظر آئی۔",
          "جب پہلی بار اس نے ترکی کی سرزمین پر قدم رکھا تو ہوا میں سمندر کی خوشبو تھی اور دور کسی مسجد کے مینار آسمان کو چھو رہے تھے۔ ریان نے سوچا: دادا نے ٹھیک کہا تھا — بعض راستے منزل تک نہیں لے جاتے، انسان کو اس کے اپنے آپ تک لے جاتے ہیں۔",
          "مگر استنبول کی گلیوں میں اس نام کا کوئی سراغ نہیں تھا جو صندوقچے کے اندر بند تھا۔ اور ریان کو ابھی یہ معلوم نہیں تھا کہ جسے وہ ڈھونڈ رہا ہے، وہ خود بھی برسوں سے کسی کا انتظار کر رہی ہے۔ (جاری ہے)",
        ],
      },
    ],
  },
  {
    publicId: "the-trust-of-light",
    title: "The Trust of Light",
    subtitle: "A Novel — English Edition of Amanat-e-Noor",
    description:
      "Spanning from the serene fields of a small Pakistani village to the historic streets of Turkey, The Trust of Light is a captivating story of faith, a cherished promise, and a love that bridges two worlds.",
    language: "en",
    authorSlug: "arman-ishaq",
    authorName: "Arman Ishaq",
    categorySlug: "fiction-novels",
    status: "published",
    isFeatured: true,
    editionGroup: "amanat-e-noor",
    publishedAt: "2026-03-08",
    ratingAvg: 4.9,
    ratingCount: 198,
    readsCount: 29870,
    chapters: [
      {
        position: 1,
        title: "Chapter One: The Last Evening in the Village",
        paragraphs: [
          "The evenings in Chak No. 36 had always been the same — gold dust over the mustard fields, smoke rising from mud courtyards, and the call to prayer binding the whole village into a single note. It was on such an evening that Rayyan sat beside his grandfather's charpai and received, in trembling hands, a small wooden box.",
          "'This is an amanat — a sacred trust,' his grandfather said, with the weight that only last words carry. 'It is not mine, and it is not yours. It belongs to the one whose name is sealed inside it. Promise me it will reach her — even if the road takes you to the other side of the world.'",
          "At that moment Noor appeared at the courtyard door, her grandfather's medicine in her hand and in her eyes the question she had never spoken aloud. Rayyan pressed the box to his chest and understood that after this evening, nothing in his life would ever be the same. Some trusts are not objects. They are a person's entire destiny.",
        ],
      },
      {
        position: 2,
        title: "Chapter Two: The Promise",
        paragraphs: [
          "After the funeral, everyone in the village gave Rayyan the same advice: sell the box, pay the debts, make life easy. But whenever he thought of opening it, he remembered his grandfather's eyes — eyes that had not lied to anyone in seventy years.",
          "Noor asked him only one question: 'And if the road is long?' 'Then the promise will be long too,' he said. She smiled, but behind the smile lay the sacrifice neither of them named — because he was the one who would go, and she was the one who would wait.",
          "That night Rayyan wrapped the box in cloth, laid his head at his mother's feet for her blessing, and left before dawn. Behind him the village slept. Ahead of him lay a journey whose map ended at a single address: Istanbul, Turkey.",
        ],
      },
      {
        position: 3,
        title: "Chapter Three: Westward",
        paragraphs: [
          "A train from Lahore, then long roads across borders — at every stop Rayyan held the box the way one holds a sleeping child. On the way he met travellers and their stories, and in every story he saw a new face of his own promise.",
          "When he first set foot on Turkish soil, the air smelled of the sea and far away the minarets of mosques touched the sky. His grandfather had been right: some roads do not lead to a destination. They lead a man to himself.",
          "But in the streets of Istanbul there was no trace of the name sealed inside the box. And Rayyan did not yet know that the one he was searching for had also been waiting, for years, for someone to arrive. (To be continued)",
        ],
      },
    ],
  },
  {
    publicId: "the-silent-observatory",
    title: "The Silent Observatory",
    subtitle: "A Novel",
    description:
      "On a hill above a sleeping town stands an observatory that has not opened its dome in thirty years — until the night its last astronomer's granddaughter finds the telescope already pointed at something that should not be there. A literary novel about grief, starlight, and the messages we send into the dark hoping someone answers.",
    language: "en",
    authorSlug: "arman-ishaq",
    authorName: "Arman Ishaq",
    categorySlug: "fiction-novels",
    status: "published",
    isFeatured: true,
    publishedAt: "2026-01-14",
    ratingAvg: 4.8,
    ratingCount: 132,
    readsCount: 18420,
    chapters: [
      {
        position: 1,
        title: "The Dome That Never Opened",
        paragraphs: [
          "The observatory had been locked for thirty years, and the town of Kallar had long ago stopped asking why. Children dared each other to touch its iron gate. Old men, drinking tea at the stall below the hill, lowered their voices when the wind carried the dome's slow groan down to the road.",
          "Zoya climbed the hill on the last evening of October with her grandfather's key heavy in her coat pocket. She was twenty-six, an engineer home from Lahore for a funeral that had already happened, and the key had been waiting in a biscuit tin in her mother's kitchen for longer than she had been alive.",
          "The lock turned with a sound like a held breath released. Inside, dust lay over everything in a soft grey handwriting — over the charts, the brass fittings, the chair where her grandfather had sat night after night, watching a sky that, according to his final notebook, had once watched back.",
        ],
      },
      {
        position: 2,
        title: "A Point of Light",
        paragraphs: [
          "The telescope was not covered. That was the first wrong thing. Instruments left for thirty years are shrouded, capped, put to sleep — but the great refractor stood bare, its lens clean, its mount oiled, and its tube angled with terrible precision at a point of sky just west of the Pleiades.",
          "Zoya did what engineers do: she checked the setting circles, the counterweights, the log of the mount's last position. The coordinates were written on a card wired to the tube, in her grandfather's upright hand: 'For whoever finds this — look, and do not look away.'",
          "She looked. At first there was only the ordinary glory of it — star upon star, the cold arithmetic of distance. Then, at the edge of the field, something crossed the light that was not a satellite, not a plane, not anything with a name she owned. It pulsed. It waited. And with a certainty she would spend the rest of her life defending, Zoya understood that it was waiting for her.",
        ],
      },
      {
        position: 3,
        title: "The Notebook of Haroon Vale",
        paragraphs: [
          "Her grandfather's final notebook began as astronomy and ended as something else entirely. The early pages were columns of figures, transit times, the patient bookkeeping of a man in love with the sky. But by the last winter of his life the columns had given way to prose, and the prose to a single repeated sentence, written forty-one times: 'It answers in intervals of eleven.'",
          "Zoya read until the light through the dome slit failed. Eleven seconds between pulses. Eleven years between the nights the observatory's log recorded a signal. Eleven — she counted them on her fingers like a child — eleven words in the sentence her grandfather had underlined on the final page.",
          "'We were never the ones transmitting,' she read aloud, to the dust and the dark. 'We were the reply.' Outside, the town switched on its lamps one by one, small and warm and unaware, and above the hill the patient sky went on with its ancient, unfinished conversation.",
        ],
      },
    ],
  },
  {
    publicId: "empires-of-the-indus",
    title: "Empires of the Indus",
    subtitle: "Five Thousand Years Along One River",
    description:
      "From the planned cities of Mohenjo-daro to the Mughal gardens of Lahore, the Indus has carried empires the way it carries silt — building worlds and burying them. This sweeping narrative history follows one river through five millennia of conquerors, poets, engineers, and ordinary people who refused to be footnotes.",
    language: "en",
    authorSlug: "arman-ishaq",
    authorName: "Arman Ishaq",
    categorySlug: "world-history",
    status: "published",
    isFeatured: true,
    publishedAt: "2025-09-02",
    ratingAvg: 4.7,
    ratingCount: 98,
    readsCount: 12064,
    chapters: [
      {
        position: 1,
        title: "The City Without a Palace",
        paragraphs: [
          "Mohenjo-daro is the great embarrassment of ancient history: a city of forty thousand people with broad streets, covered drains, and a bathhouse built like a temple — and no palace, no royal tomb, no monument to any king. For five thousand years we have told ourselves that civilization requires a throne. The Indus, calmly, disagrees.",
          "The bricks are the clue. Every brick in the city follows the same ratio — one to two to four — from the grandest granary to the humblest courtyard wall. Someone, or some assembly of someones, agreed on a standard and held it for seven centuries. That is not the signature of a tyrant. It is the signature of a culture.",
          "When the river shifted and the city emptied, its people did not vanish; they dissolved into the countryside, carrying their measures and their gods with them. Empires of stone can be excavated. Empires of habit must be read in the living — and along the Indus, if you know how to look, they are still being lived.",
        ],
      },
      {
        position: 2,
        title: "Alexander's Last River",
        paragraphs: [
          "In 326 BCE the most successful army in the world reached the Indus and discovered the limit of conquest. Alexander had taken Persia in a decade; the river valley took his army's will in a single monsoon. His soldiers, standing in rain that fell like a second sky, refused — politely, mutinously, finally — to march one step further east.",
          "What Alexander left behind was stranger than what he took: Greek kings ruling Punjabi cities, Gandharan sculptors giving the Buddha Apollo's face, coins stamped in two alphabets. The Indus did not resist the conqueror so much as absorb him, the way the river absorbs every tributary and remains itself.",
          "Historians call it the Hellenistic period, as if Greece had lent the valley a chapter. Walk the mounds at Taxila and you may decide the loan ran the other way.",
        ],
      },
    ],
  },
  {
    publicId: "khamosh-galiyan",
    title: "خاموش گلیاں",
    subtitle: "ناول",
    description:
      "ایک پرانے محلے کی تنگ گلیوں میں بسنے والے لوگوں کی کہانی — جہاں ہر دروازے کے پیچھے ایک راز، ہر چھت پر ایک انتظار اور ہر خاموشی کے پیچھے ایک پوری زندگی چھپی ہے۔ ارمان اسحاق کا یہ اردو ناول محبت، ہجرت اور یادوں کے گرد گھومتا ہے۔",
    language: "ur",
    authorSlug: "arman-ishaq",
    authorName: "ارمان اسحاق",
    categorySlug: "urdu-literature",
    status: "published",
    isFeatured: false,
    publishedAt: "2026-02-20",
    ratingAvg: 4.9,
    ratingCount: 211,
    readsCount: 27310,
    chapters: [
      {
        position: 1,
        title: "باب اول: گلی نمبر سات",
        paragraphs: [
          "گلی نمبر سات میں صبح کبھی شور سے نہیں آتی تھی۔ وہ آہستہ آہستہ، دھوپ کی ایک پتلی سی لکیر کی طرح، چھتوں سے اترتی اور ان گھروں کی دیواروں پر پھسلتی جن کے دروازے نصف صدی سے ایک ہی رنگ کے تھے — وہ رنگ جسے محلے والے 'پرانا سبز' کہتے تھے۔",
          "اسی گلی کے آخری مکان میں رہتی تھی اماں سکینہ، جن کی عمر کا اندازہ لگانا محلے کے سب سے بڑے رازوں میں سے ایک تھا۔ ان کے صحن میں ایک امرود کا درخت تھا اور ایک چارپائی، اور ان دونوں کے درمیان بیٹھ کر وہ آنے جانے والوں کو اس طرح دیکھتیں جیسے کوئی کتاب پڑھ رہی ہوں جس کا آخری باب صرف انہیں معلوم ہو۔",
          "اس صبح بھی وہ وہیں بیٹھی تھیں جب ڈاکیے نے وہ خط دیا جس پر بھیجنے والے کا نام نہیں تھا۔ اماں نے خط کو دیر تک ہاتھ میں رکھا، پھر مسکرا کر کہنے لگیں: 'بعض خطوط پچاس سال دیر سے پہنچتے ہیں، مگر پہنچ ضرور جاتے ہیں۔'",
        ],
      },
      {
        position: 2,
        title: "باب دوم: بلال کی واپسی",
        paragraphs: [
          "بلال پندرہ سال بعد گلی نمبر سات لوٹا تو اس کے ہاتھ میں صرف ایک بیگ تھا اور دل میں وہ سب باتیں جو کہی نہیں جا سکتیں۔ بس اڈے سے گلی تک کا راستہ اس نے پیدل طے کیا، جیسے ہر قدم پر وہ شہر سے پوچھ رہا ہو: کیا تم نے مجھے بھلا دیا؟",
          "شہر نے جواب میں اسے وہی پرانی خوشبوئیں دیں — بارش کے بعد مٹی کی، حلوائی کی دکان سے تازہ جلیبی کی، اور مسجد کے صحن میں کھلے ہوئے موتیے کی۔ بلال نے سوچا، انسان شہروں کو چھوڑ دیتا ہے، شہر انسانوں کو نہیں چھوڑتے۔",
          "گلی کے موڑ پر اسے رضیہ ملی — یا شاید وقت نے دونوں کو ایک دوسرے کے سامنے لا کھڑا کیا۔ پندرہ سال کی خاموشی ایک لمحے میں دونوں کے درمیان آ کھڑی ہوئی، اور بلال کو معلوم ہوا کہ بعض ملاقاتیں سلام سے نہیں، خاموشی سے شروع ہوتی ہیں۔",
        ],
      },
    ],
  },
];

seedBooks.push(
  {
    publicId: "toba-tek-singh-selected",
    title: "ٹوبہ ٹیک سنگھ — منتخب افسانے",
    subtitle: "Selected Stories of Manto",
    description:
      "منتخب افسانوں کا یہ مجموعہ منٹو کی سب سے مشہور کہانیوں کو ایک جگہ پیش کرتا ہے — بٹوارے کے زخم، انسانی فطرت کی پیچیدگی اور وہ سچائیاں جنہیں کہنے کی جرات صرف منٹو کے پاس تھی۔ اردو ادب کے ہر طالب علم کے لیے لازمی مطالعہ۔",
    language: "multi",
    authorSlug: "saadat-hasan-manto",
    authorName: "سعادت حسن منٹو",
    categorySlug: "urdu-literature",
    status: "published",
    isFeatured: false,
    publishedAt: "2024-11-05",
    ratingAvg: 4.9,
    ratingCount: 342,
    readsCount: 41022,
    chapters: [
      {
        position: 1,
        title: "پہلا افسانہ: سرحد کے اس پار",
        paragraphs: [
          "سرحد کھینچنے والوں نے نقشے پر ایک لکیر کھینچی تھی، مگر وہ یہ بھول گئے تھے کہ لکیریں زمین پر کھینچی جاتی ہیں، دلوں پر نہیں۔ گاؤں کے لوگ صبح اٹھے تو معلوم ہوا کہ کنواں ایک ملک میں رہ گیا ہے اور پیاس دوسرے میں۔",
          "بشن سنگھ روز شام کو خاردار تار کے قریب جا کھڑا ہوتا اور اس پار کے درختوں کو دیکھتا۔ کوئی اس سے پوچھتا کہ وہاں کیا دیکھتے ہو، تو وہ کہتا: 'اپنا سایہ۔ وہ وہیں رہ گیا تھا جب ہم یہاں آئے۔'",
          "کہتے ہیں کہ سرحدیں انسان بناتے ہیں، مگر انسانوں کو سرحدیں بنانے کا ہنر ابھی تک نہیں آیا۔ یہی وہ سچ ہے جو اس افسانے کی ہر سطر میں دھڑکتا ہے — کبھی ہنسی بن کر، کبھی آنسو بن کر۔",
        ],
      },
      {
        position: 2,
        title: "دوسرا افسانہ: کھڑکی کے پاس والی عورت",
        paragraphs: [
          "وہ عورت روز شام کو کھڑکی کے پاس آ بیٹھتی اور گلی کی طرف دیکھتی رہتی۔ محلے والوں نے اس کی اس عادت پر سو قصے بنا لیے تھے، مگر کسی نے یہ پوچھنے کی زحمت نہ کی کہ وہ کس کا انتظار کرتی ہے۔",
          "سچ یہ تھا کہ وہ کسی کا انتظار نہیں کرتی تھی۔ وہ صرف اس گلی کو دیکھتی تھی جس میں اس کی پوری زندگی گزری تھی — وہ گلی جو اب دھیرے دھیرے بدل رہی تھی، اور جس کے بدلنے کے ساتھ اس کی یادیں بھی مکانوں کی طرح ایک ایک کر کے گر رہی تھیں۔",
          "منٹو کی کہانیوں میں عورت کبھی موضوع نہیں ہوتی، آئینہ ہوتی ہے — جس میں پورا معاشرہ اپنا اصل چہرہ دیکھ لیتا ہے، چاہے وہ چہرہ کتنا ہی بدصورت کیوں نہ ہو۔",
        ],
      },
    ],
  },
  {
    publicId: "pride-and-prejudice",
    title: "Pride and Prejudice",
    subtitle: "The Beloved Classic",
    description:
      "Elizabeth Bennet spars with the proud Mr. Darcy in Jane Austen's sparkling comedy of manners — a novel of first impressions, family chaos, and the slow, humbling education of two people who are perfectly wrong about each other. Presented here in a reader's edition with the opening chapters.",
    language: "en",
    authorSlug: "jane-austen",
    authorName: "Jane Austen",
    categorySlug: "classics",
    status: "published",
    isFeatured: true,
    publishedAt: "2024-06-18",
    ratingAvg: 4.8,
    ratingCount: 517,
    readsCount: 62340,
    chapters: [
      {
        position: 1,
        title: "Chapter I",
        paragraphs: [
          "It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife. However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families, that he is considered as the rightful property of some one or other of their daughters.",
          "'My dear Mr. Bennet,' said his lady to him one day, 'have you heard that Netherfield Park is let at last?' Mr. Bennet replied that he had not. 'But it is,' returned she; 'for Mrs. Long has just been here, and she told me all about it.' Mr. Bennet made no answer.",
          "'Do not you want to know who has taken it?' cried his wife impatiently. 'You want to tell me, and I have no objection to hearing it.' This was invitation enough. 'Why, my dear, you must know, Mrs. Long says that Netherfield is taken by a young man of large fortune from the north of England.'",
        ],
      },
      {
        position: 2,
        title: "Chapter II",
        paragraphs: [
          "Mr. Bennet was among the earliest of those who waited on Mr. Bingley. He had always intended to visit him, though to the last always assuring his wife that he should not go; and till the evening after the visit was paid she had no knowledge of it. It was then disclosed in the following manner.",
          "Observing his second daughter employed in trimming a hat, he suddenly addressed her with: 'I hope Mr. Bingley will like it, Lizzy.' 'We are not in a way to know what Mr. Bingley likes,' said her mother resentfully, 'since we are not to visit.' 'But you forget, mamma,' said Elizabeth, 'that we shall meet him at the assemblies, and that Mrs. Long promised to introduce him.'",
          "'I do not believe Mrs. Long will do any such thing. She has two nieces of her own. She is a selfish, hypocritical woman, and I have no opinion of her.' 'No more have I,' said Mr. Bennet; 'and I am glad to find that you do not depend on her serving you.'",
        ],
      },
    ],
  },
  {
    publicId: "a-brief-history-of-the-stars",
    title: "A Brief History of the Stars",
    subtitle: "How We Learned to Read the Night",
    description:
      "From Babylonian clay tablets to the great space telescopes, this is the story of how humanity learned that the points of light above us are suns — and that we are made of their ashes. An accessible tour of stellar life and death, written for curious readers of every age.",
    language: "en",
    authorSlug: "elena-marsh",
    authorName: "Dr. Elena Marsh",
    categorySlug: "science",
    status: "published",
    isFeatured: false,
    publishedAt: "2025-04-11",
    ratingAvg: 4.6,
    ratingCount: 87,
    readsCount: 9312,
    chapters: [
      {
        position: 1,
        title: "Born in the Cold",
        paragraphs: [
          "Every star begins as an act of patience. In the coldest, darkest places in the universe — clouds of gas and dust so thin that a cubic centimetre holds fewer atoms than the best laboratory vacuum on Earth — gravity gathers material atom by atom, over hundreds of thousands of years, until the centre of the cloud begins, at last, to warm.",
          "There is no moment of ignition you could point to, no match being struck. The young star simply crosses a threshold: the core reaches ten million degrees, hydrogen nuclei begin to fuse into helium, and the energy released pushes back against gravity's squeeze. A balance is struck that may hold for billions of years. The star is, in the only sense that matters, alive.",
          "Our own Sun has kept that balance for 4.6 billion years and will keep it for roughly five billion more. Everything you have ever seen — every forest, ocean, and city — exists inside the small habitable margin of that long, steady truce.",
        ],
      },
      {
        position: 2,
        title: "The Ashes We Are Made Of",
        paragraphs: [
          "A star is a factory with exactly one product line: new elements. Hydrogen becomes helium; helium, in the hot cores of massive stars, becomes carbon and oxygen; and in the final, frantic days of the largest stars, the furnace builds iron — the heaviest element a star can forge before the end.",
          "When a massive star dies, it does not go quietly. The explosion we call a supernova outshines its entire galaxy for a few weeks and scatters the star's forged elements across interstellar space. The calcium in your bones, the iron in your blood, the oxygen in this breath — all of it was once inside a star that died before the Sun was born.",
          "'Star stuff' is not a metaphor. It is a measurement. The spectroscope, that humble prism-and-slit instrument, lets us read the chemical fingerprints of distant suns, and the fingerprints match our own. The universe, it turns out, keeps very good books — and we are written in them.",
        ],
      },
    ],
  },
  {
    publicId: "the-muqaddimah-lectures",
    title: "The Muqaddimah Lectures",
    subtitle: "Ibn Khaldun and the Birth of Social Science",
    description:
      "Six centuries before sociology had a name, a North African judge sat down to explain why dynasties rise, flourish, and decay — and invented a science. These lectures walk through the Muqaddimah's great ideas: solidarity, the cycle of power, and the economics of cities, in clear modern language.",
    language: "en",
    authorSlug: "ibn-khaldun",
    authorName: "Ibn Khaldun",
    categorySlug: "biographies",
    status: "published",
    isFeatured: false,
    publishedAt: "2025-01-27",
    ratingAvg: 4.7,
    ratingCount: 64,
    readsCount: 7418,
    chapters: [
      {
        position: 1,
        title: "The Judge Who Watched Empires Fall",
        paragraphs: [
          "Ibn Khaldun lived the history he theorised. Born in Tunis in 1332, he served — and was imprisoned by, exiled from, and recalled to — a carousel of North African courts, negotiated with Timur outside the walls of Damascus, and buried his parents, his wife, and his children along the way. When he finally withdrew to a fortress in Algeria to write, he was not a scholar imagining politics. He was a survivor auditing it.",
          "The result, the Muqaddimah of 1377, opens with an act of intellectual courage: a refusal to believe historians. Chronicles, he argued, repeat absurdities because their authors never ask whether a reported event is even possible. Before we ask whether something happened, we must understand how societies work — what they can and cannot do.",
          "It is the founding gesture of social science, made by a man in a borrowed fortress with the desert wind at his door: replace credulity with a theory of civilisation itself.",
        ],
      },
      {
        position: 2,
        title: "Asabiyyah: The Glue of History",
        paragraphs: [
          "At the centre of the Muqaddimah stands one great word: asabiyyah — the solidarity, the group feeling, that binds people tightly enough to act as one. Tribes hardened by desert life possess it in abundance; soft city dynasties, three generations into luxury, have spent it. Conquest, in Ibn Khaldun's cold arithmetic, is simply strong asabiyyah meeting weak.",
          "The cycle he describes is ruthless and recognisable: the founder's generation remembers hardship and rules with vigour; the second imitates; the third forgets, taxes heavily, builds monuments, and hires mercenaries to defend what its own people no longer believe in. Within a century, the dynasty is a shell — and somewhere at the margins, a new solidarity is gathering.",
          "Modern readers keep rediscovering the pattern in companies, movements, and nations. Ibn Khaldun would not have been surprised. He believed he was describing a law, and laws do not ask to be believed — only observed.",
        ],
      },
    ],
  },
);
