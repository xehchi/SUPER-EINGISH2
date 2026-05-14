// Practice hub — two main squares:
//   1) Connectors → opens an intermediate page with two sub-games:
//        Hot Air Balloons + Swipe Game
//   2) Changing pronouns and tenses → opens the Puzzle game
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import EnHeader from "@/components/EnHeader";
import { Button } from "@/components/ui/button";
import { allModuleStagesDone, loadSettings, ModuleId } from "@/lib/settings";
import { Sparkles, Wind, MousePointerClick, Lock, ArrowRight, Link2, Repeat } from "lucide-react";

type View = "main" | "connectors" | "rules";
type RulesKind = "balloons" | "swipe" | "puzzle";

export default function GamesHub() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const moduleId = ((id?.toUpperCase() as ModuleId) || "G") as ModuleId;
  const settings = loadSettings();
  const cfg = settings.modules[moduleId];
  const games = cfg?.games;
  const unlocked = allModuleStagesDone(moduleId);
  const [view, setView] = useState<View>("main");
  const [rules, setRules] = useState<RulesKind | null>(null);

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
          <h1 className="text-3xl font-extrabold mb-3 text-foreground">Practice locked</h1>
          <p className="text-muted-foreground mb-6">השלימי את כל שלבי Module {moduleId} כדי לפתוח את התרגול.</p>
          <Link to={`/module/${moduleId}`}><Button>אל Module {moduleId}</Button></Link>
        </main>
        <Footer />
      </div>
    );
  }

  if (rules) {
    const data = rules === "balloons" ? {
      title: "Hot Air Balloons",
      en: [
        "Balloons drift across the sky carrying Hebrew translations.",
        "Catch the balloon whose Hebrew word matches the English word in the basket.",
        `Reach ${games.targetScore ?? 100} points to win!`,
      ],
      onStart: () => navigate(`/module/${moduleId}/games/balloons`),
    } : rules === "swipe" ? {
      title: "Swipe Game",
      en: [
        "First, click on the connector word inside the paragraph to highlight it.",
        "A question appears in the center of the screen, surrounded by 3 answers.",
        "Drag the correct answer into the question area.",
      ],
      onStart: () => navigate(`/module/${moduleId}/games/swipe`),
    } : {
      title: "Changing pronouns and tenses",
      en: [
        "Read the paragraph carefully.",
        "Complete the sentence in your own words.",
        "Each correct answer reveals 2 puzzle pieces — collect all 8!",
      ],
      onStart: () => navigate(`/module/${moduleId}/games/puzzle`),
    };
    return (
      <div className="min-h-screen flex flex-col bg-gradient-soft">
        <Header />
        <main className="container mx-auto px-4 py-12 flex-1 max-w-xl">
          <div className="bg-card border border-border rounded-3xl p-8 shadow-elegant animate-pop-in">
            <h1 className="text-3xl font-extrabold mb-4 text-foreground text-center" dir="ltr">{data.title}</h1>
            <h2 className="font-bold text-lg mb-3 text-foreground" dir="ltr">Rules</h2>
            <ul className="space-y-2 mb-6 text-foreground" dir="ltr">
              {data.en.map((l, i) => <li key={i} className="flex gap-2"><span className="text-primary font-bold">→</span><span>{l}</span></li>)}
            </ul>
            <div className="flex justify-between gap-3 flex-wrap">
              <Button variant="outline" onClick={() => setRules(null)}>Back</Button>
              <Button onClick={data.onStart} className="gap-2">Start <ArrowRight className="w-4 h-4 rtl:rotate-180" /></Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background relative overflow-hidden">
      <Header />
      <main className="container mx-auto px-4 py-12 flex-1">
        <div className="text-center mb-10 animate-slide-up">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent text-accent-foreground text-sm font-medium mb-4 shadow-soft">
            <Sparkles className="w-4 h-4" />Module {moduleId}
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold text-foreground mb-2">
            Practice
          </h1>
          <p className="text-muted-foreground" dir="rtl">המשך תרגול</p>
        </div>

        {view === "main" && (
          <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            <button onClick={() => setView("connectors")} className="group bg-card aspect-[4/3] rounded-2xl border-2 border-border p-8 shadow-soft hover:shadow-elegant hover:-translate-y-1 hover:border-primary transition-all flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-5 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <Link2 className="w-10 h-10" />
              </div>
              <EnHeader as="h3" className="text-2xl mb-2 text-foreground">Connectors</EnHeader>
              <p className="text-muted-foreground text-sm" dir="rtl">מילות קישור</p>
            </button>
            <button onClick={() => { setRules("puzzle"); }} className="group bg-card aspect-[4/3] rounded-2xl border-2 border-border p-8 shadow-soft hover:shadow-elegant hover:-translate-y-1 hover:border-primary transition-all flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-5 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <Repeat className="w-10 h-10" />
              </div>
              <EnHeader as="h3" className="text-2xl mb-2 text-foreground">Changing pronouns and tenses</EnHeader>
              <p className="text-muted-foreground text-sm" dir="rtl">החלפת כינויי גוף וזמנים</p>
            </button>
          </div>
        )}

        {view === "connectors" && (
          <div className="max-w-5xl mx-auto animate-pop-in">
            <div className="flex items-center justify-between mb-6">
              <Button variant="ghost" onClick={() => setView("main")} className="gap-1"><ArrowRight className="w-4 h-4" />Back</Button>
              <h2 className="text-2xl md:text-3xl font-extrabold text-foreground">Connectors — מילות קישור</h2>
              <div />
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <button onClick={() => setRules("balloons")} className="group bg-card aspect-square rounded-2xl border-2 border-border p-6 shadow-soft hover:shadow-elegant transition-all hover:-translate-y-2 flex flex-col items-center justify-center text-center">
                <div className="w-20 h-20 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-5 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <Wind className="w-10 h-10" />
                </div>
                <EnHeader as="h3" className="text-xl mb-2 text-foreground">Hot Air Balloons</EnHeader>
                <p className="text-muted-foreground text-sm" dir="rtl">כדורים פורחים</p>
              </button>
              <button onClick={() => setRules("swipe")} className="group bg-card aspect-square rounded-2xl border-2 border-border p-6 shadow-soft hover:shadow-elegant transition-all hover:-translate-y-2 flex flex-col items-center justify-center text-center">
                <div className="w-20 h-20 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-5 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <MousePointerClick className="w-10 h-10" />
                </div>
                <EnHeader as="h3" className="text-xl mb-2 text-foreground">Swipe Game</EnHeader>
                <p className="text-muted-foreground text-sm" dir="rtl">משחק סווייפ</p>
              </button>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
