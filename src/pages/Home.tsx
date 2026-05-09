import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ParticleBg from "@/components/ParticleBg";
import { Link } from "react-router-dom";
import { loadSettings, ModuleId } from "@/lib/settings";
import { BookOpen, Sparkles, ChevronRight } from "lucide-react";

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

  return (
    <div className="h-screen flex flex-col bg-gradient-soft relative overflow-hidden">
      <Header />
      <div className="absolute inset-0 -z-10"><ParticleBg variant="sparkles" /></div>
      <main id="main" className="container mx-auto px-4 py-6 flex-1 flex flex-col justify-center min-h-0">
        <section className="text-center mb-8 animate-slide-up">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent text-accent-foreground text-sm font-medium mb-3">
            <Sparkles className="w-4 h-4" />
            לומדה אינטראקטיבית לבגרות באנגלית
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-2 text-foreground">
            Welcome to <span className="text-gradient-primary">Super English</span>
          </h1>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
            תרגול חכם, משוב מיידי ולמידה עצמית — הכל במקום אחד, גם כשאין אינטרנט.
          </p>
        </section>

        <section>
          <h2 className="text-xl md:text-2xl font-bold mb-4 flex items-center justify-center gap-2 text-center text-foreground">
            <BookOpen className="w-5 h-5 text-primary" /> Choose Module
          </h2>
          <div dir="ltr" className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-3xl mx-auto">
            {enabled.map((m, i) => (
              <Link
                key={m}
                to={`/module/${m}`}
                aria-label={`Module ${m}`}
                className="group relative overflow-hidden rounded-2xl p-4 bg-card border border-border shadow-soft hover:shadow-elegant transition-all hover:-translate-y-1 animate-pop-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${moduleColors[m]} opacity-10 group-hover:opacity-30 transition-opacity`} />
                <div className="relative">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${moduleColors[m]} flex items-center justify-center mb-3 shadow-soft text-xl font-extrabold text-white`}>
                    {m}
                  </div>
                  <div className="font-bold text-base mb-0.5 text-foreground">Module {m}</div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    Start <ChevronRight className="w-3 h-3" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
