// Puzzle game with progressive image reveal.
// 8 image pieces (4×2 grid) — each correct answer reveals more pieces.
// Final completion → image grows into a celebratory zoom view.
// Image is uploaded per-module from admin (key: `module_<id>_puzzle_image`).
// Falls back to bundled sky-and-sea image if none uploaded.
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Header from "@/components/Header";
import { loadSettings, loadProgress, saveProgress } from "@/lib/settings";
import { apiGetFile } from "@/lib/api";
import { playCorrect, playWrong, playWin } from "@/lib/sounds";
import { fireConfetti, bigConfetti, pickRandom } from "@/lib/feedback";
import { isAnswerCloseEnough } from "@/lib/fuzzy";
import { Button } from "@/components/ui/button";
import { ArrowRight, Trophy } from "lucide-react";
import defaultPuzzleImg from "@/assets/puzzle-reveal-sky-sea.jpg";

const COLS = 4, ROWS = 2;
const TOTAL_PIECES = COLS * ROWS;

export default function PuzzleGame() {
  const settings = loadSettings();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const moduleId = ((id?.toUpperCase() as any) || "G");
  const puzzles = settings.modules[moduleId as "A"]?.games?.puzzles || settings.modules.G.games.puzzles;
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState("");
  const [revealed, setRevealed] = useState<number>(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [over, setOver] = useState(false);
  const [imgUrl, setImgUrl] = useState<string>(defaultPuzzleImg);

  // Load uploaded puzzle image if any (per-module, then global fallback)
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

  const piecesPerPuzzle = useMemo(() => {
    const base = Math.floor(TOTAL_PIECES / Math.max(1, puzzles.length));
    const extra = TOTAL_PIECES - base * puzzles.length;
    return puzzles.map((_, i) => base + (i < extra ? 1 : 0));
  }, [puzzles.length]);

  const current = puzzles[idx];

  const submit = () => {
    if (!current) return;
    const ok = isAnswerCloseEnough(answer, current.acceptableAnswers);
    if (ok && answer.trim().length > 1) {
      playCorrect(); fireConfetti();
      const award = piecesPerPuzzle[idx];
      const next = Math.min(TOTAL_PIECES, revealed + award);
      setRevealed(next);
      setFeedback({ ok: true, text: pickRandom(settings.defaultCompliments, "Excellent!") });
      setTimeout(() => {
        setFeedback(null);
        if (idx + 1 >= puzzles.length || next >= TOTAL_PIECES) {
          setOver(true); bigConfetti(); playWin();
          const all = loadProgress(); if ((all as any)[moduleId]) (all as any)[moduleId].game2Done = true; saveProgress(all);
        } else {
          setIdx(idx + 1); setAnswer("");
        }
      }, 1100);
    } else {
      playWrong();
      setFeedback({ ok: false, text: "Oops! Try again in English." });
      setTimeout(() => setFeedback(null), 1300);
    }
  };

  const restart = () => { setIdx(0); setAnswer(""); setRevealed(0); setOver(false); };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-soft">
      <Header />
      <main id="main" className="container mx-auto px-4 py-8 flex-1">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-extrabold text-foreground">Changing pronouns and tenses</h1>
          <Button onClick={() => navigate(`/module/${moduleId}/games`)} variant="outline" size="sm" className="gap-1"><ArrowRight className="w-4 h-4" />Back</Button>
        </div>

        {!over ? (
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="bg-card border border-border rounded-2xl p-6 shadow-soft no-copy" onCopy={(e) => e.preventDefault()} onContextMenu={(e) => e.preventDefault()}>
                <div className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Paragraph {idx + 1} / {puzzles.length}</div>
                <p className="leading-relaxed text-foreground select-none" dir="ltr">{current?.body}</p>
              </div>
              <div className="bg-yellow-50 border-2 border-yellow-300 rounded-2xl p-6 shadow-soft">
                <div className="font-bold text-yellow-900 mb-3" dir="ltr">{current?.question}</div>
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
            </div>

            <div>
              <div className="text-sm text-muted-foreground mb-2 text-center">{revealed} / {TOTAL_PIECES} pieces revealed</div>
              <PuzzleBoard imgUrl={imgUrl} revealed={revealed} />
            </div>
          </div>
        ) : (
          <div className="text-center py-10 animate-pop-in">
            <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-4xl font-extrabold mb-2">Puzzle Complete!</h2>
            <p className="text-muted-foreground mb-6">You completed the puzzle — here's the full image.</p>
            <div className="max-w-2xl mx-auto rounded-2xl overflow-hidden shadow-elegant border-4 border-primary animate-reveal-zoom">
              <img src={imgUrl} alt="Reward" className="w-full h-auto block" />
            </div>
            <div className="flex gap-3 justify-center flex-wrap mt-6">
              <Button onClick={restart} className="rounded-full">Play again</Button>
              <Button onClick={() => navigate(`/module/${moduleId}/games`)} variant="outline" className="rounded-full">Back to Practice</Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function PuzzleBoard({ imgUrl, revealed }: { imgUrl: string; revealed: number }) {
  // Reveal order: top-left → right, then next row (intuitive)
  return (
    <div className="relative w-full aspect-[2/1] rounded-2xl overflow-hidden border border-border shadow-soft bg-muted">
      {/* Hidden background — slightly visible blurred for hint */}
      <img src={imgUrl} alt="" className="absolute inset-0 w-full h-full object-cover opacity-15 blur-md" />
      {/* Pieces grid */}
      <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${COLS},1fr)`, gridTemplateRows: `repeat(${ROWS},1fr)` }}>
        {Array.from({ length: TOTAL_PIECES }).map((_, i) => {
          const got = i < revealed;
          const col = i % COLS, row = Math.floor(i / COLS);
          return (
            <div key={i} className="relative overflow-hidden border border-white/40">
              {got ? (
                <div
                  className="absolute inset-0 animate-pop-in"
                  style={{
                    backgroundImage: `url(${imgUrl})`,
                    backgroundSize: `${COLS * 100}% ${ROWS * 100}%`,
                    backgroundPosition: `${(col / (COLS - 1)) * 100}% ${(row / (ROWS - 1)) * 100}%`,
                  }}
                />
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
