// Swipe Game — students click on connector words inside a paragraph.
// When all connectors are found, a comprehension question appears.
// Correct answer → "Excellent!" + reveals one piece of an 8-piece puzzle.
// Wrong answer → "Oops, try again".
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Header from "@/components/Header";
import EnHeader from "@/components/EnHeader";
import { loadSettings, loadProgress, saveProgress } from "@/lib/settings";
import { apiGetFile } from "@/lib/api";
import { playCorrect, playWrong, playWin } from "@/lib/sounds";
import { fireConfetti, bigConfetti } from "@/lib/feedback";
import { isAnswerCloseEnough } from "@/lib/fuzzy";
import { Button } from "@/components/ui/button";
import { ArrowRight, Trophy } from "lucide-react";
import defaultPuzzleImg from "@/assets/puzzle-reveal-sky-sea.jpg";

const COLS = 4, ROWS = 2;
const TOTAL = COLS * ROWS;

interface Token { text: string; isConnector: boolean; key: string; }

function tokenize(body: string, connectors: string[]): Token[] {
  const conns = connectors.map((c) => c.toLowerCase());
  const parts = body.split(/(\s+|[.,;:!?])/);
  const out: Token[] = [];
  let i = 0;
  while (i < parts.length) {
    let matched = false;
    for (let span = 5; span >= 1; span -= 2) {
      const slice = parts.slice(i, i + span).join("");
      const norm = slice.trim().toLowerCase().replace(/[.,;:!?]+$/, "");
      if (norm && conns.includes(norm)) {
        out.push({ text: slice, key: norm, isConnector: true });
        i += span; matched = true; break;
      }
    }
    if (!matched) { out.push({ text: parts[i], key: "", isConnector: false }); i++; }
  }
  return out;
}

export default function SwipeGame() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const moduleId = ((id?.toUpperCase() as any) || "G");
  const settings = loadSettings();
  const paragraphs = settings.modules[moduleId as "A"]?.games?.swipeParagraphs
    || settings.modules.G.games.swipeParagraphs || [];
  const [pIdx, setPIdx] = useState(0);
  const [found, setFound] = useState<Set<string>>(new Set());
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [revealed, setRevealed] = useState(0);
  const [showQuestion, setShowQuestion] = useState(false);
  const [over, setOver] = useState(false);
  const [imgUrl, setImgUrl] = useState<string>(defaultPuzzleImg);

  const piecesPerStep = useMemo(() => {
    const totalSteps = paragraphs.length * 2; // find + answer per paragraph
    const base = Math.floor(TOTAL / Math.max(1, totalSteps));
    const extra = TOTAL - base * totalSteps;
    return Array.from({ length: totalSteps }).map((_, i) => base + (i < extra ? 1 : 0));
  }, [paragraphs.length]);
  const stepRef = useState({ s: 0 })[0];

  useEffect(() => {
    let url: string | null = null;
    (async () => {
      const tryKeys = [`module_${moduleId}_puzzle_image`, "puzzle_image"];
      for (const k of tryKeys) {
        const data = await apiGetFile(k);
        if (data) {
          const blob = data instanceof Blob ? data : new Blob([data], { type: "image/jpeg" });
          url = URL.createObjectURL(blob); setImgUrl(url); return;
        }
      }
    })();
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [moduleId]);

  const current = paragraphs[pIdx];
  const tokens = useMemo(
    () => current ? tokenize(current.body, current.connectors) : [],
    [current?.id]
  );
  const targets = useMemo(
    () => current ? new Set(current.connectors.map((c) => c.toLowerCase())) : new Set<string>(),
    [current?.id]
  );

  const reveal = (n: number) => {
    setRevealed((r) => {
      const next = Math.min(TOTAL, r + n);
      if (next >= TOTAL) {
        setTimeout(() => { setOver(true); bigConfetti(); playWin(); const all = loadProgress(); if ((all as any)[moduleId]) (all as any)[moduleId].game2Done = true; saveProgress(all); }, 600);
      }
      return next;
    });
  };

  const onTokenClick = (t: Token) => {
    if (!t.isConnector || found.has(t.key)) return;
    const next = new Set(found); next.add(t.key); setFound(next);
    playCorrect(); fireConfetti();
    if ([...targets].every((k) => next.has(k))) {
      reveal(piecesPerStep[stepRef.s++] ?? 1);
      setTimeout(() => setShowQuestion(true), 500);
    }
  };

  const submit = () => {
    if (!current) return;
    const ok = isAnswerCloseEnough(answer, current.acceptableAnswers);
    if (ok && answer.trim().length > 1) {
      playCorrect(); fireConfetti();
      reveal(piecesPerStep[stepRef.s++] ?? 1);
      setFeedback({ ok: true, text: "Excellent!" });
      setTimeout(() => {
        setFeedback(null);
        if (pIdx + 1 >= paragraphs.length) {
          if (revealed + 1 < TOTAL) reveal(TOTAL); // ensure complete
        } else {
          setPIdx(pIdx + 1); setAnswer(""); setFound(new Set()); setShowQuestion(false);
        }
      }, 1100);
    } else {
      playWrong();
      setFeedback({ ok: false, text: "Oops, try again" });
      setTimeout(() => setFeedback(null), 1300);
    }
  };

  const restart = () => {
    setPIdx(0); setFound(new Set()); setAnswer(""); setRevealed(0);
    setShowQuestion(false); setOver(false); stepRef.s = 0;
  };

  if (!paragraphs.length) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-soft">
        <Header />
        <main className="container mx-auto px-4 py-20 text-center flex-1">
          <h1 className="text-3xl font-extrabold mb-3">No swipe paragraphs configured</h1>
          <Button onClick={() => navigate(`/module/${moduleId}/games`)}>חזרה למשחקים</Button>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-soft">
      <Header />
      <main id="main" className="container mx-auto px-4 py-8 flex-1">
        <div className="flex items-center justify-between mb-4">
          <EnHeader as="h1" className="text-3xl text-foreground flex-1">Swipe Game</EnHeader>
          <Button onClick={() => navigate(`/module/${moduleId}/games`)} variant="outline" size="sm" className="gap-1"><ArrowRight className="w-4 h-4" />חזרה</Button>
        </div>

        {/* Bilingual instructions */}
        <div className="max-w-3xl mx-auto bg-card border-2 border-primary/30 rounded-2xl p-5 mb-6 shadow-soft text-center">
          <div className="text-base font-bold text-foreground mb-1" dir="ltr">Click on every connector word in the paragraph. When you find them all, answer the question.</div>
          <div className="text-sm text-muted-foreground" dir="rtl">לחצי על כל מילות הקישור בפסקה. כשתמצאי את כולן, עני על השאלה.</div>
        </div>

        {!over ? (
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div
                className="bg-card border border-border rounded-2xl p-6 shadow-soft no-copy leading-loose text-lg"
                dir="ltr"
                onCopy={(e) => e.preventDefault()}
                onContextMenu={(e) => e.preventDefault()}
              >
                <div className="text-xs text-muted-foreground uppercase tracking-wide mb-2">
                  Paragraph {pIdx + 1} / {paragraphs.length} — found {found.size} / {targets.size}
                </div>
                {tokens.map((t, i) => {
                  if (!t.isConnector) return <span key={i}>{t.text}</span>;
                  const got = found.has(t.key);
                  return (
                    <span
                      key={i}
                      role="button"
                      tabIndex={0}
                      onClick={() => onTokenClick(t)}
                      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onTokenClick(t); } }}
                      className={`cursor-pointer rounded px-1 transition-all ${got ? "bg-primary text-primary-foreground font-bold animate-pop-in" : "hover:bg-accent underline decoration-dotted"}`}
                    >{t.text}</span>
                  );
                })}
              </div>

              {showQuestion && (
                <div className="bg-yellow-50 border-2 border-yellow-300 rounded-2xl p-6 shadow-soft animate-pop-in">
                  <div className="font-bold text-yellow-900 mb-3" dir="ltr">{current.question}</div>
                  <textarea
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit(); }}
                    className="w-full p-3 rounded-lg border-2 border-yellow-400 bg-white outline-none focus:border-yellow-600 min-h-[80px]"
                    dir="ltr" placeholder="Type your answer in English..."
                    aria-label="Your answer"
                  />
                  <div className="flex justify-end mt-3"><Button onClick={submit} className="rounded-full">Submit</Button></div>
                  {feedback && (
                    <div className={`mt-3 text-center font-bold animate-pop-in ${feedback.ok ? "text-green-700" : "text-red-700"}`}>{feedback.text}</div>
                  )}
                </div>
              )}
            </div>

            <div>
              <div className="text-sm text-muted-foreground mb-2 text-center">{revealed} / {TOTAL} חלקים נחשפו</div>
              <PuzzleBoard imgUrl={imgUrl} revealed={revealed} />
            </div>
          </div>
        ) : (
          <div className="text-center py-10 animate-pop-in">
            <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-4xl font-extrabold mb-2">Puzzle Complete!</h2>
            <div className="max-w-2xl mx-auto rounded-2xl overflow-hidden shadow-elegant border-4 border-primary animate-reveal-zoom">
              <img src={imgUrl} alt="Reward" className="w-full h-auto block" />
            </div>
            <div className="flex gap-3 justify-center flex-wrap mt-6">
              <Button onClick={restart} className="rounded-full">שחק שוב</Button>
              <Button onClick={() => navigate(`/module/${moduleId}/games`)} variant="outline" className="rounded-full">חזרה למשחקים</Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function PuzzleBoard({ imgUrl, revealed }: { imgUrl: string; revealed: number }) {
  return (
    <div className="relative w-full aspect-[2/1] rounded-2xl overflow-hidden border border-border shadow-soft bg-muted">
      <img src={imgUrl} alt="" className="absolute inset-0 w-full h-full object-cover opacity-15 blur-md" />
      <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${COLS},1fr)`, gridTemplateRows: `repeat(${ROWS},1fr)` }}>
        {Array.from({ length: TOTAL }).map((_, i) => {
          const got = i < revealed;
          const col = i % COLS, row = Math.floor(i / COLS);
          return (
            <div key={i} className="relative overflow-hidden border border-white/40">
              {got ? (
                <div className="absolute inset-0 animate-pop-in" style={{
                  backgroundImage: `url(${imgUrl})`,
                  backgroundSize: `${COLS * 100}% ${ROWS * 100}%`,
                  backgroundPosition: `${(col / (COLS - 1)) * 100}% ${(row / (ROWS - 1)) * 100}%`,
                }} />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-muted to-card flex items-center justify-center text-muted-foreground/40 font-extrabold text-2xl">{i + 1}</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
