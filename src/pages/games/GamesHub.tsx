// Games hub — renamed to "המשך תרגול - Practice".
// Shows two squares under the "מילות קישור - Connectors" rectangle:
// Hot Air Balloon Game and Swipe Game.
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ParticleBg from "@/components/ParticleBg";
import EnHeader from "@/components/EnHeader";
import { Button } from "@/components/ui/button";
import { allModuleStagesDone, loadSettings, ModuleId } from "@/lib/settings";
import { Sparkles, Wind, MousePointerClick, Lock, ArrowRight } from "lucide-react";

export default function GamesHub() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const moduleId = ((id?.toUpperCase() as ModuleId) || "G") as ModuleId;
  const settings = loadSettings();
  const cfg = settings.modules[moduleId];
  const games = cfg?.games;
  const unlocked = allModuleStagesDone(moduleId);
  const [showRules, setShowRules] = useState<null | "balloons" | "swipe">(null);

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
          <h1 className="text-3xl font-extrabold mb-3 text-foreground">התרגול נעול</h1>
          <p className="text-muted-foreground mb-6">השלימי את כל שלבי Module {moduleId} כדי לפתוח את התרגול הנוסף.</p>
          <Link to={`/module/${moduleId}`}><Button>אל Module {moduleId}</Button></Link>
        </main>
        <Footer />
      </div>
    );
  }

  if (showRules) {
    const rules = showRules === "balloons" ? {
      title: "Hot Air Balloons — מילות קישור",
      en: [
        "Balloons drift across the sky carrying Hebrew translations.",
        "Catch the balloon whose Hebrew word matches the English word in the basket.",
        `Correct: +${games.pointsCorrect ?? 10} and a "ding". Wrong: ${games.pointsWrong ?? -5} and shake.`,
        `Reach ${games.targetScore ?? 100} points to win — confetti will erupt!`,
      ],
      he: "תפסי את הבלון עם המילה בעברית שמתאימה למילה באנגלית בסל. מטרה: 100 נקודות.",
      onStart: () => navigate(`/module/${moduleId}/games/balloons`),
    } : {
      title: "Swipe Game — מילות קישור",
      en: [
        "Click on every connector word inside the paragraph.",
        "When you find them all, a question appears.",
        "Correct → \"Excellent!\" + a puzzle piece is revealed.",
        "Wrong → \"Oops, try again\". Collect all 8 pieces!",
      ],
      he: "לחצי על כל מילות הקישור בפסקה. אחר כך עני על השאלה כדי לחשוף חלק נוסף בפאזל.",
      onStart: () => navigate(`/module/${moduleId}/games/swipe`),
    };
    return (
      <div className="min-h-screen flex flex-col bg-gradient-soft">
        <Header />
        <main className="container mx-auto px-4 py-12 flex-1 max-w-xl">
          <div className="bg-card border border-border rounded-3xl p-8 shadow-elegant animate-pop-in">
            <h1 className="text-3xl font-extrabold mb-4 text-foreground text-center">{rules.title}</h1>
            <h2 className="font-bold text-lg mb-3 text-foreground" dir="ltr">Rules</h2>
            <ul className="space-y-2 mb-3 text-foreground" dir="ltr">
              {rules.en.map((l, i) => <li key={i} className="flex gap-2"><span className="text-primary font-bold">→</span><span>{l}</span></li>)}
            </ul>
            <p className="text-sm text-muted-foreground mb-6 text-center" dir="rtl">{rules.he}</p>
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
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-sky-100 via-background to-accent/30 relative overflow-hidden">
      <Header />
      <div className="absolute inset-0 -z-10"><ParticleBg variant="sparkles" /></div>
      <div className="absolute -top-24 -left-16 w-72 h-72 rounded-full bg-primary/10 blur-3xl animate-pulse-glow -z-10" />
      <div className="absolute bottom-10 -right-20 w-80 h-80 rounded-full bg-accent/40 blur-3xl animate-pulse-glow -z-10" />
      <main className="container mx-auto px-4 py-12 flex-1">
        <div className="text-center mb-10 animate-slide-up">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent text-accent-foreground text-sm font-medium mb-4 shadow-soft">
            <Sparkles className="w-4 h-4 animate-pulse" />Module {moduleId}
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold text-foreground mb-2 bg-gradient-to-r from-primary via-primary-glow to-primary bg-clip-text text-transparent">
            המשך תרגול - Practice
          </h1>
        </div>

        {/* Connectors rectangle containing the two game squares */}
        <div className="max-w-5xl mx-auto bg-card/80 backdrop-blur border-4 border-primary/30 rounded-3xl p-6 md:p-10 shadow-elegant animate-pop-in">
          <h2 className="text-3xl md:text-4xl font-extrabold text-center mb-1 text-foreground">
            מילות קישור <span className="text-primary">— Connectors</span>
          </h2>
          <p className="text-center text-muted-foreground mb-8" dir="ltr">Pick a practice game</p>
          <div className="grid md:grid-cols-2 gap-6">
            <button onClick={() => setShowRules("balloons")} className="group relative bg-card aspect-square rounded-2xl border-2 border-border p-6 shadow-soft hover:shadow-elegant transition-all hover:-translate-y-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring overflow-hidden flex flex-col items-center justify-center text-center">
              <div className="absolute inset-0 bg-gradient-to-br from-sky-300/20 via-transparent to-blue-500/20 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative">
                <div className="w-24 h-24 mx-auto rounded-2xl bg-gradient-to-br from-sky-400 to-blue-500 text-white flex items-center justify-center mb-5 shadow-elegant group-hover:scale-110 group-hover:rotate-6 transition-transform">
                  <Wind className="w-12 h-12" />
                </div>
                <EnHeader as="h3" className="text-2xl mb-2 text-foreground">Hot Air Balloon Game</EnHeader>
                <p className="text-muted-foreground text-sm" dir="rtl">כדורים פורחים ומילות קישור</p>
              </div>
            </button>
            <button onClick={() => setShowRules("swipe")} className="group relative bg-card aspect-square rounded-2xl border-2 border-border p-6 shadow-soft hover:shadow-elegant transition-all hover:-translate-y-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring overflow-hidden flex flex-col items-center justify-center text-center">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-400/20 via-transparent to-pink-500/20 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative">
                <div className="w-24 h-24 mx-auto rounded-2xl bg-gradient-to-br from-purple-400 to-pink-500 text-white flex items-center justify-center mb-5 shadow-elegant group-hover:scale-110 group-hover:-rotate-6 transition-transform">
                  <MousePointerClick className="w-12 h-12" />
                </div>
                <EnHeader as="h3" className="text-2xl mb-2 text-foreground">Swipe Game</EnHeader>
                <p className="text-muted-foreground text-sm" dir="rtl">סימון מילות קישור + פאזל</p>
              </div>
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
