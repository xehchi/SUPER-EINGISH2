// Puzzle game: complete the sentence to reveal pieces of a puzzle.
// 8 pieces total, distributed across the configured paragraphs.
import { useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { loadSettings, loadProgress, saveProgress } from "@/lib/settings";
import { playCorrect, playWrong, playWin } from "@/lib/sounds";
import { fireConfetti, bigConfetti, pickRandom } from "@/lib/feedback";
import { isAnswerCloseEnough } from "@/lib/fuzzy";
import { Button } from "@/components/ui/button";
import { ArrowRight, Trophy } from "lucide-react";

const TOTAL_PIECES = 8;

export default function PuzzleGame() {
  const settings = loadSettings();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const moduleId = ((id?.toUpperCase() as any) || "G");
  const puzzles = settings.modules[moduleId as "A"]?.games?.puzzles || settings.modules.G.games.puzzles;
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState("");
  const [pieces, setPieces] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [over, setOver] = useState(false);

  const piecesPerPuzzle = useMemo(() => {
    const base = Math.floor(TOTAL_PIECES / Math.max(1, puzzles.length));
    const extra = TOTAL_PIECES - base * puzzles.length;
    return puzzles.map((_, i) => base + (i < extra ? 1 : 0));
  }, [puzzles.length]);

  const current = puzzles[idx];

  const submit = () => {
    if (!current) return;
    const ok = isAnswerCloseEnough(answer, current.acceptableAnswers);
    const a = answer.trim();
    if (ok && a.length > 1) {
      playCorrect(); fireConfetti();
      const award = piecesPerPuzzle[idx];
      const next = [...pieces];
      for (let i = 0; i < award; i++) next.push(next.length);
      setPieces(next);
      setFeedback({ ok: true, text: pickRandom(settings.defaultCompliments, "מצוין!") });
      setTimeout(() => {
        setFeedback(null);
        if (idx + 1 >= puzzles.length || next.length >= TOTAL_PIECES) {
          setOver(true); bigConfetti(); playWin();
          const all = loadProgress(); (all as any)[moduleId] && ((all as any)[moduleId].game2Done = true); saveProgress(all);
        } else {
          setIdx(idx + 1); setAnswer("");
        }
      }, 1200);
    } else {
      playWrong();
      setFeedback({ ok: false, text: "Oops! Try again in English." });
      setTimeout(() => setFeedback(null), 1400);
    }
  };

  const restart = () => { setIdx(0); setAnswer(""); setPieces([]); setOver(false); };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-soft">
      <Header />
      <main id="main" className="container mx-auto px-4 py-8 flex-1">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-extrabold text-foreground">Puzzle Challenge</h1>
          <Button onClick={() => navigate(`/module/${moduleId}/games`)} variant="outline" size="sm" className="gap-1"><ArrowRight className="w-4 h-4" />חזרה</Button>
        </div>

        {!over ? (
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="bg-card border border-border rounded-2xl p-6 shadow-soft">
                <div className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Paragraph {idx + 1} / {puzzles.length}</div>
                <p className="leading-relaxed text-foreground" dir="ltr">{current?.body}</p>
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
              <div className="text-sm text-muted-foreground mb-2 text-center">{pieces.length} / {TOTAL_PIECES} pieces collected</div>
              <div className="grid grid-cols-4 gap-2 aspect-square bg-muted rounded-2xl p-3 shadow-soft border border-border">
                {Array.from({ length: TOTAL_PIECES }).map((_, i) => {
                  const got = i < pieces.length;
                  return (
                    <div key={i} className={`rounded-lg flex items-center justify-center font-extrabold text-2xl transition-all ${got ? "bg-gradient-primary text-white shadow-soft animate-pop-in" : "bg-card border-2 border-dashed border-border text-muted-foreground/40"}`}>
                      {got ? "★" : i + 1}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-20 animate-pop-in">
            <Trophy className="w-20 h-20 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-4xl font-extrabold mb-2">Puzzle Complete!</h2>
            <p className="text-muted-foreground mb-6">השלמת את הפאזל בהצלחה</p>
            <div className="flex gap-3 justify-center flex-wrap">
              <Button onClick={restart} className="rounded-full">שחק שוב</Button>
              <Button onClick={() => navigate(`/module/${moduleId}/games`)} variant="outline" className="rounded-full">חזרה למשחקים</Button>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
