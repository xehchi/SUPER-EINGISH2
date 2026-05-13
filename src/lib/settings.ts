// App-wide settings - persisted via the hybrid storage layer (disk + localStorage)
import { apiGetSettings, apiPutSettings } from "./api";
import type { ThemeConfig } from "./theme";
import { DEFAULT_THEME } from "./theme";
export type ModuleId = "A" | "C" | "E" | "G";

export interface Recommendation { id: string; name: string; role: string; text: string; }
export interface QuizQuestion { question: string; options: string[]; correctIndex: number; }

export interface PuzzleParagraph {
  id: string;
  body: string;
  question: string;
  acceptableAnswers: string[]; // case-insensitive substring matches
}

export interface OpenQuestion {
  enabled: boolean;
  type: "open" | "mcq";
  question: string;
  acceptableAnswers: string[]; // for open
  options: string[];           // for mcq
  correctIndex: number;        // for mcq
}

export interface SwipeParagraph {
  id: string;
  body: string;
  connectors: string[]; // exact connector words to find in the paragraph
  question: string;
  acceptableAnswers: string[];
}

export interface ModuleGames {
  enabled: boolean;
  livesStart: number;
  durationSec: number;       // total game time
  wordsCount: number;        // how many words in a balloons round
  targetScore?: number;      // balloons: points needed to win (default 100)
  pointsCorrect?: number;    // default +10
  pointsWrong?: number;      // default -5
  linkingPairs: { en: string; he: string }[];
  puzzles: PuzzleParagraph[];
  swipeParagraphs?: SwipeParagraph[];
}

export interface ModuleConfig {
  id: ModuleId;
  enabled: boolean;
  openingText: string;
  openingButtonText: string;
  indexTitle: string;
  stage4: { buttonLabel: string; translation: string };
  stage5: { buttonLabel: string; translation: string; bodyText: string; wordsToHighlight: string[]; openQuestion: OpenQuestion };
  stage6: { buttonLabel: string; translation: string; bodyText: string; questions: QuizQuestion[] };
  stage7: { buttonLabel: string; translation: string; title?: string; author?: string; paragraphs?: string[]; bodyText: string; questions: QuizQuestion[] };
  games: ModuleGames;
  pdfKey?: string;
  sentencesXlsxKey?: string;
}

export interface GamesConfig {
  enabled: boolean;
  livesStart: number;
  linkingPairs: { en: string; he: string }[];
  puzzles: PuzzleParagraph[];
}

export interface AppSettings {
  adminPassword: string;
  authorizedEmails: string[];
  requireEmailLogin: boolean;
  aboutContent: string; // markdown
  recommendations: Recommendation[];
  modules: Record<ModuleId, ModuleConfig>;
  complimentsXlsxKey?: string;
  defaultSentences: string[];
  defaultCompliments: string[];
  soundsEnabled: boolean;
  games: GamesConfig;
  theme: ThemeConfig;
  puzzleImageKey?: string; // optional global override
  homeTitle: string;
  homeSubtitle: string;
}

const defaultModule = (id: ModuleId): ModuleConfig => ({
  id, enabled: true,
  openingText: "האם אתם מוכנים?",
  openingButtonText: "כן, אני מוכן!",
  indexTitle: "some basic tips for doing an unseen",
  stage4: { buttonLabel: "title and ideas", translation: "כותרת ורעיונות" },
  stage5: {
    buttonLabel: "dates names and numbers",
    translation: "תאריכים, שמות ומספרים",
    bodyText: "On Monday, March 5th, 2023, Sarah Cohen and David Levi traveled from Tel Aviv to Jerusalem. They met 12 students at the Hebrew University and gave 3 lectures about climate change. The event was organized by Professor Miller in November.",
    wordsToHighlight: ["Monday", "March", "Sarah", "David", "Tel Aviv", "Jerusalem", "12", "3", "Miller", "November"],
    openQuestion: {
      enabled: true,
      type: "open",
      question: "Where did Sarah and David travel to?",
      acceptableAnswers: ["Jerusalem", "to Jerusalem", "from tel aviv to jerusalem"],
      options: ["Jerusalem", "Tel Aviv", "Haifa", "Eilat"],
      correctIndex: 0,
    },
  },
  stage6: {
    buttonLabel: "first and last stanzas",
    translation: "פסקאות ראשונה ואחרונה",
    bodyText: "First stanza:\nThe sun rose slowly over the quiet village, painting the sky in shades of gold. Anna woke early, eager to begin her journey to the mountains where she had spent every summer of her childhood.\n\n... (middle paragraphs) ...\n\nLast stanza:\nAs the sun set behind the peaks, Anna realized that returning home was not about places — it was about rediscovering who she was. The mountains had given her the answer she had been searching for all year.",
    questions: [
      { question: "What is the main idea of the text?", options: ["Cooking recipes", "A journey of self discovery", "Sports news", "City traffic"], correctIndex: 1 },
      { question: "Where does Anna go?", options: ["The beach", "The mountains", "The desert", "The city"], correctIndex: 1 },
    ],
  },
  stage7: {
    buttonLabel: "pre-reading questions",
    translation: "שאלות קדם קריאה",
    bodyText: "Stanza 1: Recycling has become an essential practice in modern society...\nStanza 2: Many countries have introduced laws to reduce plastic usage...\nStanza 3: Schools play a key role in teaching the next generation about sustainability...",
    questions: [
      { question: "What is the text mainly about?", options: ["Music", "Recycling and sustainability", "Sports", "Cooking"], correctIndex: 1 },
      { question: "Who is mentioned as having a key role?", options: ["Doctors", "Schools", "Athletes", "Chefs"], correctIndex: 1 },
    ],
  },
  games: {
    enabled: true,
    livesStart: 3,
    durationSec: 90,
    wordsCount: 6,
    linkingPairs: [
      { en: "Because", he: "בגלל" },
      { en: "So that", he: "כדי ש" },
      { en: "So", he: "אז" },
      { en: "Therefore", he: "לכן" },
      { en: "Although", he: "למרות ש" },
      { en: "However", he: "אולם" },
      { en: "But", he: "אבל" },
      { en: "As a result", he: "כתוצאה מכך" },
    ],
    puzzles: [
      {
        id: "p1",
        body: "In her second study, Dr. Berger found that people who daydream find more creative solutions to problems. As a result, several companies decided to give their employees a break from work during the day.",
        question: "Daydreaming helps the brain think of new ideas, therefore, _______",
        acceptableAnswers: ["companies decided to give their employees a break", "give employees a break", "break from work"],
      },
    ],
  },
});

export const DEFAULT_SETTINGS: AppSettings = {
  adminPassword: "1234",
  authorizedEmails: [],
  requireEmailLogin: false,
  aboutContent: `# About Super English

ברוכים הבאים ל-**Super English**!

אתר זה נבנה כדי לסייע לתלמידים להתכונן לבגרות באנגלית בצורה אינטראקטיבית, מהנה ויעילה.

- תרגול אינטראקטיבי
- משוב מיידי
- אופליין מלא`,
  recommendations: [
    { id: "1", name: "מירי כהן", role: "מורה לאנגלית", text: "כלי נפלא לתלמידים! עוזר מאוד בהכנה לבגרות." },
    { id: "2", name: "דוד לוי", role: "תלמיד י\"ב", text: "התרגולים ברורים והעיצוב נעים מאוד לעבודה." },
  ],
  modules: { A: defaultModule("A"), C: defaultModule("C"), E: defaultModule("E"), G: defaultModule("G") },
  defaultSentences: [
    "No plastic bags, thank you!",
    "It is safe to cross the road.",
    "Reading every day improves your English.",
    "Recycling helps protect our planet.",
    "Healthy food gives us energy.",
  ],
  defaultCompliments: ["מצוין! 🌟", "כל הכבוד!", "אתה אלוף!", "עבודה נהדרת!", "מדהים, המשך כך!", "פנטסטי!", "אחלה תשובה!"],
  soundsEnabled: true,
  theme: DEFAULT_THEME,
  homeTitle: "Welcome to Super English",
  homeSubtitle: "תרגול חכם, משוב מיידי ולמידה עצמית — הכל במקום אחד, גם כשאין אינטרנט.",
  games: {
    enabled: true,
    livesStart: 3,
    linkingPairs: [
      { en: "Because", he: "בגלל" },
      { en: "So that", he: "כדי ש" },
      { en: "So", he: "אז" },
      { en: "In order to", he: "כדי ש" },
      { en: "Therefore", he: "לכן" },
      { en: "Although", he: "למרות ש" },
      { en: "Despite", he: "למרות ה" },
      { en: "However", he: "אולם" },
      { en: "But", he: "אבל" },
      { en: "As a result", he: "כתוצאה מכך" },
    ],
    puzzles: [
      {
        id: "p1",
        body: "In her second study, Dr. Berger found that people who daydream find more creative solutions to problems. She believes that daydreaming allows the brain to make new associations between ideas. As a result of these studies, several companies decided to give their employees a break from work during the day, to let them daydream. These companies reported that some of their best-selling products were the result of ideas that employees had during that time.",
        question: "Complete the sentence: daydreaming helps the brain think of new ideas, therefore, _______",
        acceptableAnswers: ["companies decided to give their employees a break", "give their employees a break", "break from work"],
      },
      {
        id: "p2",
        body: "There are several solutions to these problems. In Copenhagen, the city is planning to build additional lanes for cyclists. In New York, there are plans to build separate lanes for cyclists and for pedestrians. In one New York neighborhood, a group of cyclists who are worried about this dangerous behavior helps the police to enforce the law. In Copenhagen, the mayor has used a friendlier method: cyclists who obey the law and respect others are rewarded with a box of chocolates.",
        question: "Why do some cyclists get a reward from the mayor of Copenhagen?",
        acceptableAnswers: ["they obey the law and respect others", "obey the law", "respect others"],
      },
      {
        id: "p3",
        body: "Jeff Sloan says that the cell phone has become a personal spy. \"Cell phone users don't realize that sensitive information like bank accounts and health information can also be tracked,\" he explains. \"However, advertising companies and other interested companies must first get people's permission to use their cell phone information,\" says Sloan.",
        question: "According to Sloan, before advertising companies start to track people, they should _______",
        acceptableAnswers: ["get people's permission", "get permission", "ask for permission"],
      },
    ],
  },
};

let cache: AppSettings = DEFAULT_SETTINGS;
let loaded = false;

function deepMerge<T>(base: T, over: any): T {
  if (over == null) return base;
  if (Array.isArray(base)) return (Array.isArray(over) ? over : base) as any;
  if (typeof base === "object" && typeof over === "object") {
    const out: any = { ...base };
    for (const k of Object.keys(over)) out[k] = deepMerge((base as any)[k], over[k]);
    return out;
  }
  return over as T;
}

export async function initSettings(): Promise<AppSettings> {
  const raw = await apiGetSettings();
  cache = raw ? deepMerge(DEFAULT_SETTINGS, raw) : DEFAULT_SETTINGS;
  loaded = true;
  return cache;
}

export function loadSettings(): AppSettings {
  if (!loaded) {
    // synchronous best-effort fallback (localStorage cache only)
    try {
      const raw = localStorage.getItem("super_english_settings_v1");
      if (raw) cache = deepMerge(DEFAULT_SETTINGS, JSON.parse(raw));
    } catch {}
    loaded = true;
  }
  return cache;
}

export function saveSettings(s: AppSettings): void {
  cache = s;
  apiPutSettings(s); // fire-and-forget; localStorage is updated synchronously inside
}

// Per-user progress in browser (per requirements)
export interface ModuleProgress {
  stage1: boolean; stage2: boolean; stage4: boolean; stage5: boolean;
  stage6: boolean; stage7: boolean; stage8: boolean;
  gamesUnlocked?: boolean;
  game1Done?: boolean; game2Done?: boolean;
}

const PROGRESS_KEY = "super_english_progress_v1";

export function loadProgress(): Record<ModuleId, ModuleProgress> {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const empty: ModuleProgress = { stage1: false, stage2: false, stage4: false, stage5: false, stage6: false, stage7: false, stage8: false };
  return { A: { ...empty }, C: { ...empty }, E: { ...empty }, G: { ...empty } };
}

export function saveProgress(p: Record<ModuleId, ModuleProgress>): void {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
}

export function markStage(mod: ModuleId, stage: keyof ModuleProgress) {
  const all = loadProgress();
  (all[mod] as any)[stage] = true;
  saveProgress(all);
}

export function allModuleStagesDone(mod: ModuleId): boolean {
  const p = loadProgress()[mod];
  return p.stage1 && p.stage2 && p.stage4 && p.stage5 && p.stage6 && p.stage7 && p.stage8;
}
