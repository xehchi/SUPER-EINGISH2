import Header from "@/components/Header";
import SkyBg from "@/components/SkyBg";
import { Link } from "react-router-dom";
import { loadSettings, ModuleId } from "@/lib/settings";
import { BookOpen, Sparkles, ChevronRight, Heart } from "lucide-react";

const moduleColors: Record<string, string> = {
  A: "from-emerald-400 to-green-500",
  C: "from-lime-400 to-green-500",
  E: "from-green-400 to-teal-500",
  G: "from-teal-400 to-emerald-500",
};

const ORDER: ModuleId[] = ["A", "C", "E", "G"];

export default function Home() {
  const s = loadSettings();
  const enabled = ORDER.filter((k) => s.modules[k]?.enabled);
  const showSky = s.theme?.cloudsEnabled !== false;

  return (
    <div className="h-screen flex flex-col relative overflow-hidden">
      <Header />
      {showSky && <SkyBg variant={s.theme?.skyVariant || "sunset"} />}
      <main id="main" className="container mx-auto px-4 py-6 flex-1 flex flex-col justify-center min-h-0 relative">
        <section className="text-center mb-8 animate-slide-up">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/70 backdrop-blur text-foreground text-sm font-medium mb-3 shadow-soft animate-float">
            <Sparkles className="w-4 h-4 text-primary animate-spin-slow" />
            לומדה אינטראקטיבית לבגרות באנגלית
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-2 text-foreground drop-shadow-md">
            {s.homeTitle.split(/(\s)/).map((w, i) =>
              i === s.homeTitle.split(/(\s)/).length - 1 || w === "Super English" ? (
                <span key={i} className="text-gradient-primary">{w}</span>
              ) : <span key={i}>{w}</span>
            )}
          </h1>
          <p className="text-base md:text-lg text-foreground/80 max-w-2xl mx-auto bg-white/40 backdrop-blur-sm rounded-full px-4 py-2 inline-block">
            {s.homeSubtitle}
          </p>
        </section>

        <section>
          <h2 className="text-xl md:text-2xl font-bold mb-4 flex items-center justify-center gap-2 text-center text-foreground drop-shadow">
            <BookOpen className="w-5 h-5 text-primary" /> Choose Module
          </h2>
          <div dir="ltr" className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-3xl mx-auto">
            {enabled.map((m, i) => (
              <Link
                key={m}
                to={`/module/${m}`}
                aria-label={`Module ${m}`}
                className="group relative overflow-hidden rounded-2xl p-4 bg-card/85 backdrop-blur border border-white/60 shadow-elegant hover:shadow-glow transition-all hover:-translate-y-2 hover:rotate-1 animate-pop-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${moduleColors[m]} opacity-10 group-hover:opacity-40 transition-opacity`} />
                <div className="relative">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${moduleColors[m]} flex items-center justify-center mb-3 shadow-soft text-xl font-extrabold text-white group-hover:scale-110 group-hover:-rotate-6 transition-transform`}>
                    {m}
                  </div>
                  <div className="font-bold text-base mb-0.5 text-foreground">Module {m}</div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    Start <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* tiny credits — Footer is intentionally hidden on Home */}
        <div className="absolute bottom-2 inset-x-0 text-center text-xs text-foreground/70">
          <span className="inline-flex items-center gap-1 bg-white/40 backdrop-blur rounded-full px-3 py-1">
            <Heart className="w-3 h-3 text-primary" /> פותח על ידי <strong>א. סקיבין</strong>
            <a href="tel:0556768815" className="text-primary hover:underline" dir="ltr">055-6768815</a>
          </span>
        </div>
      </main>
    </div>
  );
}
