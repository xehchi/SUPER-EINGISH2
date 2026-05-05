// App-wide settings persisted to localStorage
export type ModuleId = "A" | "C" | "E" | "G";

export interface Recommendation {
  id: string;
  name: string;
  role: string;
  text: string;
}

export interface QuizQuestion {
  question: string;
  options: string[]; // 4 options
  correctIndex: number;
}

export interface ModuleConfig {
  id: ModuleId;
  enabled: boolean;
  openingText: string;
  openingButtonText: string;
  indexTitle: string;
  stage4: { buttonLabel: string; translation: string };
  stage5: { buttonLabel: string; translation: string; bodyText: string; wordsToHighlight: string[] };
  stage6: { buttonLabel: string; translation: string; bodyText: string; questions: QuizQuestion[] };
  stage7: { buttonLabel: string; translation: string; bodyText: string; questions: QuizQuestion[] };
  // file keys (IndexedDB):
  pdfKey?: string; // exam pdf
  sentencesXlsxKey?: string; // stage 4 sentences
}

export interface AppSettings {
  adminPassword: string;
  authorizedEmails: string[];
  requireEmailLogin: boolean;
  aboutContent: string;
  recommendations: Recommendation[];
  modules: Record<ModuleId, ModuleConfig>;
  // Global compliments xlsx
  complimentsXlsxKey?: string;
  // Built-in defaults
  defaultSentences: string[];
  defaultCompliments: string[];
}

const KEY = "super_english_settings_v1";

const defaultModule = (id: ModuleId): ModuleConfig => ({
  id,
  enabled: true,
  openingText: "האם אתם מוכנים?",
  openingButtonText: "כן, אני מוכן!",
  indexTitle: "כמה טיפים בסיסיים לביצוע קריאה בלתי נראית",
  stage4: { buttonLabel: "title and ideas", translation: "כותרת ורעיונות" },
  stage5: {
    buttonLabel: "dates names and numbers",
    translation: "תאריכים, שמות ומספרים",
    bodyText:
      "On Monday, March 5th, 2023, Sarah Cohen and David Levi traveled from Tel Aviv to Jerusalem. They met 12 students at the Hebrew University and gave 3 lectures about climate change. The event was organized by Professor Miller in November.",
    wordsToHighlight: ["Monday", "March", "Sarah", "David", "Tel Aviv", "Jerusalem", "12", "3", "Miller", "November"],
  },
  stage6: {
    buttonLabel: "first and last stanzas",
    translation: "פסקאות ראשונה ואחרונה",
    bodyText:
      "First stanza:\nThe sun rose slowly over the quiet village, painting the sky in shades of gold. Anna woke early, eager to begin her journey to the mountains where she had spent every summer of her childhood.\n\n... (middle paragraphs) ...\n\nLast stanza:\nAs the sun set behind the peaks, Anna realized that returning home was not about places — it was about rediscovering who she was. The mountains had given her the answer she had been searching for all year.",
    questions: [
      {
        question: "What is the main idea of the text?",
        options: ["Cooking recipes", "A journey of self discovery", "Sports news", "City traffic"],
        correctIndex: 1,
      },
      {
        question: "Where does Anna go?",
        options: ["The beach", "The mountains", "The desert", "The city"],
        correctIndex: 1,
      },
    ],
  },
  stage7: {
    buttonLabel: "pre-reading questions",
    translation: "שאלות קדם קריאה",
    bodyText:
      "Stanza 1: Recycling has become an essential practice in modern society...\nStanza 2: Many countries have introduced laws to reduce plastic usage...\nStanza 3: Schools play a key role in teaching the next generation about sustainability...",
    questions: [
      {
        question: "What is the text mainly about?",
        options: ["Music", "Recycling and sustainability", "Sports", "Cooking"],
        correctIndex: 1,
      },
      {
        question: "Who is mentioned as having a key role?",
        options: ["Doctors", "Schools", "Athletes", "Chefs"],
        correctIndex: 1,
      },
    ],
  },
});

export const DEFAULT_SETTINGS: AppSettings = {
  adminPassword: "1234",
  authorizedEmails: [],
  requireEmailLogin: false,
  aboutContent:
    "ברוכים הבאים ל-Super English!\n\nאתר זה נבנה כדי לסייע לתלמידים להתכונן לבגרות באנגלית בצורה אינטראקטיבית, מהנה ויעילה.\n\nהאתר פותח על ידי צוות מסור של מורים ומפתחים, מתוך אהבה לחינוך וללמידה עצמית.",
  recommendations: [
    { id: "1", name: "מירי כהן", role: "מורה לאנגלית", text: "כלי נפלא לתלמידים! עוזר מאוד בהכנה לבגרות." },
    { id: "2", name: "דוד לוי", role: "תלמיד י\"ב", text: "התרגולים ברורים והעיצוב נעים מאוד לעבודה." },
  ],
  modules: {
    A: defaultModule("A"),
    C: defaultModule("C"),
    E: defaultModule("E"),
    G: defaultModule("G"),
  },
  defaultSentences: [
    "No plastic bags, thank you!",
    "It is safe to cross the road.",
    "Reading every day improves your English.",
    "Recycling helps protect our planet.",
    "Healthy food gives us energy.",
  ],
  defaultCompliments: [
    "מצוין! 🌟",
    "כל הכבוד!",
    "אתה אלוף!",
    "עבודה נהדרת!",
    "מדהים, המשך כך!",
    "פנטסטי!",
    "אחלה תשובה!",
  ],
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_SETTINGS, ...parsed, modules: { ...DEFAULT_SETTINGS.modules, ...(parsed.modules || {}) } };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(s: AppSettings): void {
  localStorage.setItem(KEY, JSON.stringify(s));
}

// Per-user progress (browser-local)
export interface ModuleProgress {
  stage1: boolean;
  stage2: boolean;
  stage4: boolean;
  stage5: boolean;
  stage6: boolean;
  stage7: boolean;
  stage8: boolean;
}

const PROGRESS_KEY = "super_english_progress_v1";

export function loadProgress(): Record<ModuleId, ModuleProgress> {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const empty: ModuleProgress = {
    stage1: false, stage2: false, stage4: false, stage5: false, stage6: false, stage7: false, stage8: false,
  };
  return { A: { ...empty }, C: { ...empty }, E: { ...empty }, G: { ...empty } };
}

export function saveProgress(p: Record<ModuleId, ModuleProgress>): void {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
}

export function markStage(mod: ModuleId, stage: keyof ModuleProgress) {
  const all = loadProgress();
  all[mod][stage] = true;
  saveProgress(all);
}
