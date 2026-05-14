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
  openingText: "Are you ready?",
  openingButtonText: "Yes, I am!",
  indexTitle: "Some basic tips for doing an unseen",
  stage4: { buttonLabel: "Title and ideas", translation: "כותרת ורעיונות" },
  stage5: {
    buttonLabel: "Dates, names and numbers",
    translation: "תאריכים, שמות ומספרים",
    bodyText: "Two years ago, on the 3rd of August, 2024, he decided to do similar research on high school students to find out if they could also benefit from writing a diary. Fifty high school students volunteered for the research project. For 6 months, they spent about 20 minutes every evening writing down their thoughts and feelings. David Clark was one of the volunteers. Although he wasn't enthusiastic about writing a diary he participated in the project because his friends did",
    wordsToHighlight: ["Two", "3rd of August", "2024", "Fifty", "6", "20", "David Clark"],
    openQuestion: {
      enabled: true,
      type: "open",
      question: "How much time did the students spend every evening writing a diary?",
      acceptableAnswers: ["20 minutes", "twenty minutes", "about 20 minutes", "20 min"],
      options: ["20 minutes", "6 months", "Fifty minutes", "2 years"],
      correctIndex: 0,
    },
  },
  stage6: {
    buttonLabel: "First And Last Stanzas",
    translation: "פסקאות ראשונה ואחרונה",
    bodyText: "First stanza:\nHave you ever been frightened or under stress and suddenly found yourself laughing? After a good laugh, you probably felt a lot better. Laughter often helps us deal with frightening or stressful situations. It relaxes us and makes us feel safe.\n\n... (middle paragraphs) ...\n\nLast stanza:\nAs a result of these findings, some hospitals trained doctors and nurses to encourage their patients to laugh more. In addition, doctors have published many articles about the effect of laughter on their patients. It seems that laughter is really a very serious subject!",
    questions: [
      {
        question: "What is the text's message?",
        options: [
          "Laughter is frightening",
          "Laughter is relaxing",
          "Hospitals have published articles about laughter",
          "Laughter makes people serious",
        ],
        correctIndex: 1,
      },
    ],
  },
  stage7: {
    buttonLabel: "Pre-Reading Questions",
    translation: "שאלות קדם קריאה",
    title: "A Spy In Your Pocket",
    author: "Frank Taylor",
    paragraphs: [
      "Cell phones are everywhere. Most teenagers cannot imagine life without one. They use them for messaging, music, photos and games — all day, every day.",
      "A teenager named Mark from Boston says his phone knows everything about him: where he goes, who he talks to and even when he sleeps. He is one of millions of teenagers whose phones quietly track their lives.",
      "Companies collect this information to sell better advertising. Privacy experts warn that users should know what data is being shared and have the right to say no.",
    ],
    bodyText: "",
    questions: [
      {
        question: "What does the teenager Mark say about his phone? (para. ii)",
        options: [
          "It is broken",
          "It knows everything about him",
          "He never uses it",
          "It belongs to his mother",
        ],
        correctIndex: 1,
      },
      {
        question: "Who collects information from cell phones? (para. iii)",
        options: ["Schools", "Companies", "Doctors", "Parents"],
        correctIndex: 1,
      },
    ],
  },
  games: {
    enabled: true,
    livesStart: 3,
    durationSec: 90,
    wordsCount: 6,
    targetScore: 100,
    pointsCorrect: 10,
    pointsWrong: -5,
    linkingPairs: [
      { en: "Because", he: "בגלל" },
      { en: "So that", he: "כדי ש" },
      { en: "So", he: "אז" },
      { en: "In order to", he: "כדי ל" },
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
        body: "In her second study, Dr. Berger found that people who daydream find more creative solutions to problems. She believes that daydreaming allows the brain to make new associations between ideas. As a result of these studies, several companies decided to give their employees a break from work during the day to let them daydream. These companies reported that some of their best-selling products were the result of ideas that employees had during that time.",
        question: "Complete the sentence: Daydreaming helps the brain think of new ideas, therefore, ___________________________________________________",
        acceptableAnswers: ["companies decided to give their employees a break", "give their employees a break", "break from work", "give employees a break"],
      },
      {
        id: "p2",
        body: "In one New York neighborhood, a group of cyclists who are worried about this dangerous behavior helps the police to enforce the law. They report cyclists who do not obey traffic rules. In Copenhagen, the mayor has used a friendlier method: cyclists who obey the law and respect others are rewarded with a box of chocolates. Although these attempts are sometimes successful, more serious efforts should be made in order to solve the problems and let everyone enjoy the benefits of cycling.",
        question: "Why do some cyclists get a reward from the mayor of Copenhagen?",
        acceptableAnswers: ["they obey the law and respect others", "obey the law", "respect others", "they obey the law"],
      },
      {
        id: "p3",
        body: "The fact that cell phone users can be tracked worries many people. They claim that cell phone companies don't do enough to protect people's privacy. Jeff Sloan, who works for an organization called \"Protection of Privacy\", says that the cell phone has become a personal spy. \"Cell phone users don't realize that sensitive information like bank accounts and health information can also be tracked,\" he explains. \"I agree that tracking has advantages in certain situations like car accidents and other emergencies. I also know that some people want to receive advertisements that are relevant to them. However, advertising companies and other interested companies must first get people's permission to use their cell phone information,\" says Sloan.",
        question: "COMPLETE THE SENTENCE: According to Sloan, before advertising companies start to track people, they should ________________",
        acceptableAnswers: ["get people's permission", "get permission to use their cell phone information", "ask for permission", "get permission"],
      },
      {
        id: "p4",
        body: "The library that Jenny went to does not have any books. Instead, it has things that you don't expect to find in a library — for example, suitcases, toys and kitchen equipment. People pay a fee to become members of the library. Then they can borrow any item from the library and keep it for two weeks and she went there to borrow the things that she needed.",
        question: "Toys are an example of _____________________________",
        acceptableAnswers: ["the things that she needed", "things that she needed", "things to borrow from the library", "things you don't expect to find in a library"],
      },
    ],
  },
});

export const DEFAULT_SETTINGS: AppSettings = {
  adminPassword: "1234",
  authorizedEmails: [],
  requireEmailLogin: false,
  aboutContent: `# About Super English

Welcome to **Super English**!

The platform was built to help students prepare for the English Bagrut…

- Interactive practice
- Immediate feedback
- Self-paced learning`,
  recommendations: [
    { id: "1", name: "ר. שפירא", role: "מנטורית", text: "כלי נפלא לתלמידות! עוזר מאוד בהכנה לבגרות באנגלית." },
    { id: "2", name: "שרה קיסנר", role: "רכזת פרויקטים לקידום יזמות בהוראה", text: "תרגול אינטראקטיבי, משוב מיידי ועיצוב מזמין — מומלץ מאוד." },
    { id: "3", name: "רות נאור", role: "מורה לאנגלית כיתה י\"א", text: "פלטפורמה מצוינת — התלמידים שלי נהנים ומתקדמים בקצב שלהם." },
    { id: "4", name: "שירה כהן", role: "תלמידת י\"ב", text: "התרגולים מאוד עוזרים לי להתכונן לבגרות. ממליצה בחום!" },
  ],
  modules: { A: defaultModule("A"), C: defaultModule("C"), E: defaultModule("E"), G: defaultModule("G") },
  defaultSentences: [
    "No plastic bags, thank you!",
    "It is safe to cross the road.",
    "Reading every day improves your English.",
    "Recycling helps protect our planet.",
    "Healthy food gives us energy.",
  ],
  defaultCompliments: ["Great!", "Awesome!", "Very good!", "Excellent!", "Fantastic!", "Well done!", "Amazing!"],
  soundsEnabled: true,
  theme: DEFAULT_THEME,
  homeTitle: "Welcome to Super English",
  homeSubtitle: "תרגול חכם, משוב מיידי ולמידה עצמית — הכל במקום אחד.",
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
