// Hot-air balloon practice game — performance-friendly DOM/SVG.
// Click the balloon whose Hebrew matches the English word in the basket.
// On a correct click, the balloon flies to the basket, attaches and lifts off.
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { loadProgress, saveProgress, loadSettings } from "@/lib/settings";
import { playCorrect, playWrong, playWin } from "@/lib/sounds";
import { fireConfetti, bigConfetti } from "@/lib/feedback";
import { Button } from "@/components/ui/button";
import { Heart, ArrowRight, Trophy } from "lucide-react";
import Header from "@/components/Header";
import SkyBg from "@/components/SkyBg";

interface Balloon {
  id: number; he: string; en: string;
  x: number; y: number; vx: number; vy: number;
  color1: string; color2: string;
  flying?: boolean;        // attached → flying to basket
  liftOff?: boolean;       // basket+balloon lifting up
}

const COLOR_PAIRS = [
  ["#ef4444", "#b91c1c"], ["#f59e0b", "#b45309"], ["#22c55e", "#15803d"],
  ["#3b82f6", "#1e40af"], ["#a855f7", "#6b21a8"], ["#ec4899", "#9d174d"],
  ["#06b6d4", "#0e7490"], ["#facc15", "#a16207"],
];

export default function BalloonsGame() {
  const settings = loadSettings();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const moduleId = ((id?.toUpperCase() as any) || "G");
  const games = settings.modules[moduleId as "A"]?.games || settings.modules.G.games;
  const allPairs = games.linkingPairs;
  const wordsCount = Math.min(games.wordsCount || 6, allPairs.length);
  const pairs = useMemo(() => [...allPairs].sort(() => Math.random() - 0.5).slice(0, wordsCount), [moduleId]);
  const targetScore = games.targetScore ?? 100;
  const pointsCorrect = games.pointsCorrect ?? 10;
  const pointsWrong = games.pointsWrong ?? -5;
  const [livesStart] = useState(games.livesStart);
  const [lives, setLives] = useState(livesStart);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(games.durationSec || 90);
  const [remainingPairs, setRemainingPairs] = useState(() => [...pairs]);
  const [currentEn, setCurrentEn] = useState<string>(() => pairs[0]?.en ?? "");
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [over, setOver] = useState<"win" | "lose" | null>(null);
  const [feedback, setFeedback] = useState("");
  const [basketLifting, setBasketLifting] = useState(false);
  const arenaRef = useRef<HTMLDivElement>(null);
  const basketRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(0);
  const lockRef = useRef(false); // pause clicks while a "fly to basket" animation is running

  useEffect(() => {
    if (over) return;
    const t = setInterval(() => setTimeLeft((s) => {
      if (s <= 1) { setOver("lose"); return 0; }
      return s - 1;
    }), 1000);
    return () => clearInterval(t);
  }, [over]);

  const spawn = (correctEn: string) => {
    if (!arenaRef.current) return;
    const w = arenaRef.current.clientWidth;
    const correct = pairs.find((p) => p.en === correctEn);
    if (!correct) return;
    const distractors = pairs.filter((p) => p.en !== correctEn).sort(() => Math.random() - 0.5).slice(0, 3);
    const set = [correct, ...distractors].sort(() => Math.random() - 0.5);
    const newOnes: Balloon[] = set.map((p, i) => {
      const [c1, c2] = COLOR_PAIRS[Math.floor(Math.random() * COLOR_PAIRS.length)];
      return {
        id: ++idRef.current, he: p.he, en: p.en,
        x: 30 + (i * (w - 130)) / set.length + Math.random() * 30,
        y: -120 - i * 70,
        vx: (Math.random() - 0.5) * 0.3,
        vy: 0.45 + Math.random() * 0.35,
        color1: c1, color2: c2,
      };
    });
    setBalloons(newOnes);
  };

  useEffect(() => { if (currentEn) spawn(currentEn); /* eslint-disable-next-line */ }, [currentEn]);

  // Animation loop (paused while a balloon is flying to basket)
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const arena = arenaRef.current;
      if (arena && !lockRef.current) {
        const h = arena.clientHeight;
        setBalloons((bs) => bs.map((b) => {
          if (b.flying || b.liftOff) return b;
          let nx = b.x + b.vx, ny = b.y + b.vy;
          if (nx < 0 || nx > arena.clientWidth - 100) b.vx *= -1;
          if (ny > h - 100) {
            if (b.en === currentEn) {
              setLives((l) => { const nl = l - 1; if (nl <= 0) setOver("lose"); return nl; });
              playWrong();
            }
            ny = -120;
            nx = Math.random() * (arena.clientWidth - 120);
          }
          return { ...b, x: nx, y: ny };
        }));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [currentEn]);

  const advanceWord = (next: { en: string; he: string }[]) => {
    if (next.length === 0) {
      setOver("win"); bigConfetti(); playWin();
      const all = loadProgress(); (all as any)[moduleId] && ((all as any)[moduleId].game2Done === undefined && ((all as any)[moduleId].game1Done = true));
      if ((all as any)[moduleId]) (all as any)[moduleId].game1Done = true;
      saveProgress(all);
    } else {
      setCurrentEn(next[0].en);
    }
  };

  const click = (b: Balloon) => {
    if (over || lockRef.current) return;
    if (b.en === currentEn) {
      lockRef.current = true;
      playCorrect(); fireConfetti();
      setScore((s) => {
        const ns = s + pointsCorrect;
        if (ns >= targetScore) { setOver("win"); bigConfetti(); playWin(); }
        return ns;
      });
      setFeedback("✓ Correct!");

      // Compute target = basket position (relative to arena)
      const arena = arenaRef.current!;
      const basket = basketRef.current!;
      const aRect = arena.getBoundingClientRect();
      const bRect = basket.getBoundingClientRect();
      const targetX = bRect.left - aRect.left + bRect.width / 2 - 50;
      const targetY = bRect.top - aRect.top - 110;

      setBalloons((bs) => bs.map((x) => x.id === b.id ? { ...x, flying: true, x: targetX, y: targetY } : x));

      setTimeout(() => {
        setBasketLifting(true);
        setBalloons((bs) => bs.map((x) => x.id === b.id ? { ...x, liftOff: true } : x));
        setTimeout(() => {
          setBasketLifting(false);
          setFeedback("");
          const next = remainingPairs.filter((p) => p.en !== currentEn);
          setRemainingPairs(next);
          lockRef.current = false;
          // Re-cycle words if needed (so player can keep earning points to 100)
          if (next.length === 0) {
            setRemainingPairs([...pairs]);
            setCurrentEn(pairs[0]?.en ?? "");
          } else {
            advanceWord(next);
          }
        }, 1100);
      }, 700);
    } else {
      playWrong();
      setScore((s) => Math.max(0, s + pointsWrong));
      setLives((l) => { const nl = l - 1; if (nl <= 0) setOver("lose"); return nl; });
      setFeedback(`✗ ${pointsWrong}`);
      // shake the arena
      arenaRef.current?.classList.add("animate-shake");
      setTimeout(() => arenaRef.current?.classList.remove("animate-shake"), 350);
      setTimeout(() => setFeedback(""), 700);
    }
  };

  const restart = () => {
    setLives(livesStart); setScore(0); setTimeLeft(games.durationSec || 90);
    setRemainingPairs([...pairs]); setCurrentEn(pairs[0]?.en ?? ""); setOver(null);
    setBasketLifting(false); lockRef.current = false;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main id="main" className="flex-1 relative overflow-hidden" ref={arenaRef} style={{ minHeight: "78vh" }}>
        <SkyBg variant="day" />

        {/* HUD */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10 gap-2 flex-wrap">
          <div className="bg-white/85 backdrop-blur rounded-full px-4 py-2 shadow-soft flex items-center gap-2">
            {Array.from({ length: livesStart }).map((_, i) => (
              <Heart key={i} className={`w-5 h-5 ${i < lives ? "text-red-500 fill-red-500" : "text-gray-300"}`} />
            ))}
          </div>
          <div className="bg-white/85 backdrop-blur rounded-full px-4 py-2 shadow-soft font-bold">⏱ {timeLeft}s</div>
          <div className="bg-white/85 backdrop-blur rounded-full px-4 py-2 shadow-soft font-bold">Score: {score} / {targetScore}</div>
          <Button onClick={() => navigate(`/module/${moduleId}/games`)} variant="outline" size="sm" className="bg-white/85 gap-1"><ArrowRight className="w-4 h-4" />Back</Button>
        </div>

        {/* Basket with current English word */}
        <div
          ref={basketRef}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 text-center transition-transform duration-1000"
          style={{ transform: basketLifting ? "translate(-50%,-130vh)" : "translateX(-50%)" }}
        >
          <div className="bg-white/95 backdrop-blur rounded-2xl px-6 py-3 shadow-elegant border-2 border-primary mb-2 animate-pulse-glow">
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Match this</div>
            <div className="text-2xl font-extrabold text-primary" dir="ltr">{currentEn}</div>
          </div>
          {/* basket SVG */}
          <svg width="120" height="80" viewBox="0 0 120 80">
            {/* ropes */}
            <line x1="14" y1="10" x2="22" y2="40" stroke="#78350f" strokeWidth="2" />
            <line x1="106" y1="10" x2="98" y2="40" stroke="#78350f" strokeWidth="2" />
            <line x1="60" y1="0" x2="60" y2="38" stroke="#78350f" strokeWidth="2" />
            {/* basket body — woven */}
            <rect x="18" y="38" width="84" height="36" rx="6" fill="#92400e" />
            <pattern id="weave" x="0" y="0" width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M0 0L10 10M10 0L0 10" stroke="#78350f" strokeWidth="2" />
            </pattern>
            <rect x="18" y="38" width="84" height="36" rx="6" fill="url(#weave)" opacity="0.6" />
            <rect x="16" y="34" width="88" height="8" rx="3" fill="#78350f" />
          </svg>
        </div>

        {/* Balloons */}
        {balloons.map((b) => (
          <button
            key={b.id}
            onClick={() => click(b)}
            disabled={!!b.flying || !!b.liftOff || lockRef.current}
            className={`absolute focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white rounded-full ${b.flying ? "transition-all duration-700 ease-out" : b.liftOff ? "" : "animate-balloon-bob"}`}
            style={{
              left: b.x, top: b.y,
              animation: b.liftOff ? "lift-off 1.1s ease-in forwards" : undefined,
            }}
            aria-label={`Balloon ${b.he}`}
          >
            <HotAirBalloon color1={b.color1} color2={b.color2} word={b.he} />
          </button>
        ))}

        {feedback && (
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 bg-black/80 text-white px-6 py-3 rounded-full font-bold text-xl animate-pop-in z-20">{feedback}</div>
        )}

        {over && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur flex items-center justify-center z-30">
            <div className="bg-card rounded-3xl p-10 text-center shadow-elegant max-w-md mx-4 animate-pop-in">
              {over === "win" ? <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" /> : <Heart className="w-16 h-16 text-red-500 mx-auto mb-4" />}
              <h2 className="text-3xl font-extrabold mb-2">{over === "win" ? "You won! 🎉" : "Try again?"}</h2>
              <p className="text-muted-foreground mb-6">Score: {score}</p>
              <div className="flex gap-3 justify-center flex-wrap">
                <Button onClick={restart} className="rounded-full">Play again</Button>
                <Button onClick={() => navigate(`/module/${moduleId}/games`)} variant="outline" className="rounded-full">Back to Practice</Button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function HotAirBalloon({ color1, color2, word }: { color1: string; color2: string; word: string }) {
  const gid = `g-${color1.replace("#", "")}`;
  return (
    <svg width="100" height="140" viewBox="0 0 100 140" style={{ filter: "drop-shadow(0 12px 18px rgba(0,0,0,.25))" }}>
      <defs>
        <radialGradient id={gid} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="35%" stopColor={color1} />
          <stop offset="100%" stopColor={color2} />
        </radialGradient>
      </defs>
      {/* envelope */}
      <path d="M50 5 C82 5 95 30 95 55 C95 80 80 95 50 100 C20 95 5 80 5 55 C5 30 18 5 50 5 Z" fill={`url(#${gid})`} />
      {/* vertical stripes */}
      <path d="M50 5 C50 50 50 100 50 100" stroke={color2} strokeWidth="1.5" opacity="0.5" />
      <path d="M30 8 C30 50 30 95 30 95" stroke={color2} strokeWidth="1" opacity="0.4" />
      <path d="M70 8 C70 50 70 95 70 95" stroke={color2} strokeWidth="1" opacity="0.4" />
      {/* word label inside envelope */}
      <text x="50" y="58" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff" style={{ paintOrder: "stroke", stroke: color2, strokeWidth: 3 }}>{word}</text>
      {/* burner */}
      <rect x="44" y="100" width="12" height="6" fill="#444" />
      {/* ropes */}
      <line x1="20" y1="98" x2="36" y2="118" stroke="#444" strokeWidth="1.2" />
      <line x1="80" y1="98" x2="64" y2="118" stroke="#444" strokeWidth="1.2" />
      <line x1="50" y1="106" x2="50" y2="118" stroke="#444" strokeWidth="1.2" />
      {/* mini basket */}
      <rect x="34" y="118" width="32" height="16" rx="3" fill="#92400e" />
      <rect x="34" y="118" width="32" height="16" rx="3" fill="url(#weave-bal)" opacity="0.5" />
      <pattern id="weave-bal" x="0" y="0" width="6" height="6" patternUnits="userSpaceOnUse">
        <path d="M0 0L6 6M6 0L0 6" stroke="#78350f" strokeWidth="1.5" />
      </pattern>
    </svg>
  );
}
