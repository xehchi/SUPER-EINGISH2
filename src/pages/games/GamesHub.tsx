// Games hub. When opened from /module/:id/games, uses that module's games config.
// When opened from the legacy /games route, falls back to module G.
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ParticleBg from "@/components/ParticleBg";
import { Button } from "@/components/ui/button";
import { allModuleStagesDone, loadSettings, ModuleId } from "@/lib/settings";
import { Sparkles, Wind, PuzzleIcon, Lock, ArrowRight } from "lucide-react";

export default function GamesHub() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const moduleId = ((id?.toUpperCase() as ModuleId) || "G") as ModuleId;
  const settings = loadSettings();
  const cfg = settings.modules[moduleId];
  const games = cfg?.games;
  const unlocked = allModuleStagesDone(moduleId);
  const [showRules, setShowRules] = useState<null | "balloons" | "puzzle">(null);

  if (!cfg || !games?.enabled) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-soft">
        <Header />
        <main className="container mx-auto px-4 py-20 text-center flex-1">
          <h1 className="text-3xl font-extrabold mb-3">המשחקים אינם פעילים</h1>
          <Link to={`/module/${moduleId}`}><Button>חזרה למודול</Button></Link>
        </main>
        <Footer />
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-soft">
        <Header />
        <main className="container mx-auto px-4 py-20 text-center flex-1">
          <Lock className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-3xl font-extrabold mb-3 text-foreground">המשחקים נעולים</h1>
          <p className="text-muted-foreground mb-6">השלם את כל שלבי Module {moduleId} כדי לשחרר את משחקי הבונוס.</p>
          <Link to={`/module/${moduleId}`}><Button>אל Module {moduleId}</Button></Link>
        </main>
        <Footer />
      </div>
    );
  }

  if (showRules) {
    const rules = showRules === "balloons" ? {
      title: "Hot Air Balloon Game",
      lines: [
        "Balloons drift across the sky carrying Hebrew translations.",
        "Catch the balloon whose Hebrew word matches the English word in the basket.",
        "Wrong choice or missed correct balloon → lose a life.",
        `You have ${games.livesStart} lives and ${games.durationSec}s.`,
      ],
      onStart: () => navigate(`/module/${moduleId}/games/balloons`),
    } : {
      title: "Puzzle Challenge",
      lines: [
        "Read each paragraph carefully.",
        "Answer the highlighted question (in yellow) in English.",
        "Each correct answer awards puzzle pieces — collect all 8 to win.",
      ],
      onStart: () => navigate(`/module/${moduleId}/games/puzzle`),
    };
    return (
      <div className="min-h-screen flex flex-col bg-gradient-soft">
        <Header />
        <main className="container mx-auto px-4 py-12 flex-1 max-w-xl">
          <div className="bg-card border border-border rounded-3xl p-8 shadow-elegant animate-pop-in">
            <h1 className="text-3xl font-extrabold mb-4 text-foreground" dir="ltr">{rules.title}</h1>
            <h2 className="font-bold text-lg mb-3 text-foreground" dir="ltr">Rules</h2>
            <ul className="space-y-2 mb-6 text-foreground" dir="ltr">
              {rules.lines.map((l, i) => <li key={i} className="flex gap-2"><span className="text-primary font-bold">→</span><span>{l}</span></li>)}
            </ul>
            <div className="flex justify-between gap-3 flex-wrap">
              <Button variant="outline" onClick={() => setShowRules(null)}>Back</Button>
              <Button onClick={rules.onStart} className="gap-2">Start <ArrowRight className="w-4 h-4 rtl:rotate-180" /></Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-soft relative overflow-hidden">
      <Header />
      <div className="absolute inset-0 -z-10"><ParticleBg variant="sparkles" /></div>
      <main className="container mx-auto px-4 py-12 flex-1">
        <div className="text-center mb-12 animate-slide-up">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent text-accent-foreground text-sm font-medium mb-4">
            <Sparkles className="w-4 h-4" />Module {moduleId} — Bonus
          </div>
          <h1 className="text-5xl font-extrabold text-foreground mb-3">Bonus Games</h1>
          <p className="text-muted-foreground">בחר משחק לתרגול נוסף</p>
        </div>
        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <button onClick={() => setShowRules("balloons")} className="group bg-card border border-border rounded-3xl p-8 shadow-soft hover:shadow-elegant transition-all hover:-translate-y-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-500 text-white flex items-center justify-center mb-4 shadow-soft group-hover:scale-110 transition-transform"><Wind className="w-8 h-8" /></div>
            <h3 className="text-2xl font-extrabold mb-2 text-foreground">Hot Air Balloons</h3>
            <p className="text-muted-foreground">תרגול מילות קישור — תפוס את הבלון עם התרגום הנכון</p>
          </button>
          <button onClick={() => setShowRules("puzzle")} className="group bg-card border border-border rounded-3xl p-8 shadow-soft hover:shadow-elegant transition-all hover:-translate-y-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-400 to-pink-500 text-white flex items-center justify-center mb-4 shadow-soft group-hover:scale-110 transition-transform"><PuzzleIcon className="w-8 h-8" /></div>
            <h3 className="text-2xl font-extrabold mb-2 text-foreground">Puzzle Challenge</h3>
            <p className="text-muted-foreground">השלם פסקאות ואסוף חלקי פאזל</p>
          </button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
