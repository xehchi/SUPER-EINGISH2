// 2.5D balloon-catching game using DOM + CSS perspective for performance
// (no WebGL required → runs on weak hardware). Hot-air balloons drift across
// a dynamic sky. Drag the basket OR click a balloon to "catch" it onto the
// basket carrying the matching English word.
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { loadProgress, saveProgress, loadSettings } from "@/lib/settings";
import { playCorrect, playWrong, playWin } from "@/lib/sounds";
import { fireConfetti, bigConfetti, pickRandom } from "@/lib/feedback";
import { Button } from "@/components/ui/button";
import { Heart, ArrowRight, Trophy } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

interface Balloon { id: number; he: string; en: string; x: number; y: number; vx: number; vy: number; color: string; }
const COLORS = ["#ef4444", "#f59e0b", "#22c55e", "#3b82f6", "#a855f7", "#ec4899", "#06b6d4"];

export default function BalloonsGame() {
  const settings = loadSettings();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const moduleId = ((id?.toUpperCase() as any) || "G");
  const games = settings.modules[moduleId as "A"]?.games || settings.modules.G.games;
  const allPairs = games.linkingPairs;
  const wordsCount = Math.min(games.wordsCount || 6, allPairs.length);
  const pairs = useMemo(() => [...allPairs].sort(() => Math.random() - 0.5).slice(0, wordsCount), [moduleId]);
  const [livesStart] = useState(games.livesStart);
  const [lives, setLives] = useState(livesStart);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(games.durationSec || 90);
  const [remainingPairs, setRemainingPairs] = useState(() => [...pairs]);
  const [currentEn, setCurrentEn] = useState<string>(() => pairs[0]?.en ?? "");
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [over, setOver] = useState<"win" | "lose" | null>(null);
  const [feedback, setFeedback] = useState("");
  const arenaRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(0);

  // game timer
  useEffect(() => {
    if (over) return;
    const t = setInterval(() => setTimeLeft((s) => {
      if (s <= 1) { setOver("lose"); return 0; }
      return s - 1;
    }), 1000);
    return () => clearInterval(t);
  }, [over]);


  // spawn 4 balloons including the correct one
  const spawn = (correctEn: string) => {
    if (!arenaRef.current) return;
    const w = arenaRef.current.clientWidth;
    const correct = pairs.find((p) => p.en === correctEn);
    if (!correct) return;
    const distractors = pairs.filter((p) => p.en !== correctEn).sort(() => Math.random() - 0.5).slice(0, 3);
    const set = [correct, ...distractors].sort(() => Math.random() - 0.5);
    const newOnes: Balloon[] = set.map((p, i) => ({
      id: ++idRef.current, he: p.he, en: p.en,
      x: 30 + (i * (w - 100)) / set.length + Math.random() * 30,
      y: -100 - i * 80,
      vx: (Math.random() - 0.5) * 0.4,
      vy: 0.6 + Math.random() * 0.4,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    }));
    setBalloons(newOnes);
  };

  useEffect(() => { if (currentEn) spawn(currentEn); /* eslint-disable-next-line */ }, [currentEn]);

  // animation loop
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const arena = arenaRef.current;
      if (arena) {
        const h = arena.clientHeight;
        setBalloons((bs) => bs.map((b) => {
          let nx = b.x + b.vx, ny = b.y + b.vy;
          if (nx < 0 || nx > arena.clientWidth - 80) b.vx *= -1;
          if (ny > h - 80) {
            // missed → if it was correct, lose a life
            if (b.en === currentEn) {
              setLives((l) => { const nl = l - 1; if (nl <= 0) setOver("lose"); return nl; });
              playWrong();
            }
            // respawn this balloon at top
            ny = -100;
            nx = Math.random() * (arena.clientWidth - 100);
          }
          return { ...b, x: nx, y: ny };
        }));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [currentEn]);

  const click = (b: Balloon) => {
    if (over) return;
    if (b.en === currentEn) {
      playCorrect(); fireConfetti();
      setScore((s) => s + 10);
      const next = remainingPairs.filter((p) => p.en !== currentEn);
      setRemainingPairs(next);
      setFeedback("✓ Correct!");
      setTimeout(() => setFeedback(""), 800);
      if (next.length === 0) {
        setOver("win");
        bigConfetti(); playWin();
        const all = loadProgress(); (all as any)[moduleId] && ((all as any)[moduleId].game1Done = true); saveProgress(all);
      } else {
        setCurrentEn(next[0].en);
      }
    } else {
      playWrong();
      setLives((l) => { const nl = l - 1; if (nl <= 0) setOver("lose"); return nl; });
      setFeedback("✗ Try again");
      setTimeout(() => setFeedback(""), 800);
    }
  };

  const restart = () => { setLives(livesStart); setScore(0); setTimeLeft(games.durationSec || 90); setRemainingPairs([...pairs]); setCurrentEn(pairs[0]?.en ?? ""); setOver(null); };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main id="main" className="flex-1 relative overflow-hidden bg-gradient-sky" ref={arenaRef} style={{ minHeight: "75vh", perspective: "1000px" }}>
        {/* dynamic clouds */}
        {[0,1,2,3].map((i) => (
          <div key={i} className="absolute opacity-80 pointer-events-none"
            style={{ top: `${10 + i * 18}%`, animation: `drift-cloud ${40 + i * 10}s linear infinite`, animationDelay: `${i * -8}s` }}>
            <div style={{ width: 120 + i * 30, height: 50 + i * 10, background: "white", borderRadius: 999, filter: "blur(2px)" }} />
          </div>
        ))}

        {/* HUD */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
          <div className="bg-white/80 backdrop-blur rounded-full px-4 py-2 shadow-soft flex items-center gap-2">
            {Array.from({ length: livesStart }).map((_, i) => (
              <Heart key={i} className={`w-5 h-5 ${i < lives ? "text-red-500 fill-red-500" : "text-gray-300"}`} />
            ))}
          </div>
          <div className="bg-white/80 backdrop-blur rounded-full px-4 py-2 shadow-soft font-bold">⏱ {timeLeft}s</div>
          <div className="bg-white/80 backdrop-blur rounded-full px-4 py-2 shadow-soft font-bold">Score: {score}</div>
          <Button onClick={() => navigate(`/module/${moduleId}/games`)} variant="outline" size="sm" className="bg-white/80 gap-1"><ArrowRight className="w-4 h-4" />חזרה</Button>
        </div>

        {/* Basket with current English word */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 text-center" style={{ transform: "translateX(-50%) translateZ(50px)" }}>
          <div className="bg-white/95 backdrop-blur rounded-2xl px-6 py-3 shadow-elegant border-2 border-primary mb-2 animate-pulse-glow">
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Match this</div>
            <div className="text-2xl font-extrabold text-primary" dir="ltr">{currentEn}</div>
          </div>
          <div className="mx-auto w-32 h-20 rounded-b-3xl border-4 border-amber-700 bg-amber-100 shadow-elegant" style={{ background: "repeating-linear-gradient(45deg, #d97706, #d97706 4px, #92400e 4px, #92400e 8px)" }} />
        </div>

        {/* Balloons */}
        {balloons.map((b) => (
          <button
            key={b.id}
            onClick={() => click(b)}
            className="absolute focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white rounded-full animate-balloon-bob"
            style={{ left: b.x, top: b.y, transform: "translateZ(20px)" }}
            aria-label={`Balloon ${b.he}`}
          >
            <div className="relative">
              <div style={{ width: 80, height: 100, background: `radial-gradient(circle at 35% 35%, ${b.color}, ${b.color}cc 60%, ${b.color}88)`, borderRadius: "50% 50% 45% 45%", boxShadow: "0 10px 30px rgba(0,0,0,.25), inset -10px -15px 25px rgba(0,0,0,.2)" }}>
                <div className="absolute inset-0 flex items-center justify-center text-white font-bold text-sm" style={{ textShadow: "0 2px 4px rgba(0,0,0,.5)" }} dir="rtl">{b.he}</div>
              </div>
              <div className="mx-auto" style={{ width: 2, height: 30, background: "#444" }} />
            </div>
          </button>
        ))}

        {feedback && (
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 bg-black/80 text-white px-6 py-3 rounded-full font-bold text-xl animate-pop-in z-20">{feedback}</div>
        )}

        {over && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur flex items-center justify-center z-30">
            <div className="bg-card rounded-3xl p-10 text-center shadow-elegant max-w-md mx-4 animate-pop-in">
              {over === "win" ? <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" /> : <Heart className="w-16 h-16 text-red-500 mx-auto mb-4" />}
              <h2 className="text-3xl font-extrabold mb-2">{over === "win" ? "ניצחת! 🎉" : "ניסיון נוסף?"}</h2>
              <p className="text-muted-foreground mb-6">Score: {score}</p>
              <div className="flex gap-3 justify-center flex-wrap">
                <Button onClick={restart} className="rounded-full">שחק שוב</Button>
                <Button onClick={() => navigate(`/module/${moduleId}/games`)} variant="outline" className="rounded-full">חזרה למשחקים</Button>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
