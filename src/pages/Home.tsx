import Header from "@/components/Header";
import { Link } from "react-router-dom";
import { loadSettings } from "@/lib/settings";
import { BookOpen, Sparkles, ArrowLeft } from "lucide-react";

const moduleColors: Record<string, string> = {
  A: "from-emerald-400 to-green-500",
  C: "from-lime-400 to-green-500",
  E: "from-green-400 to-teal-500",
  G: "from-teal-400 to-emerald-500",
};

export default function Home() {
  const s = loadSettings();
  const enabled = (Object.keys(s.modules) as Array<keyof typeof s.modules>).filter((k) => s.modules[k].enabled);

  return (
    <div className="min-h-screen bg-gradient-soft">
      <Header />
      <main className="container mx-auto px-4 py-12">
        <section className="text-center mb-16 animate-slide-up">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent text-accent-foreground text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            לומדה אינטראקטיבית לבגרות באנגלית
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-4">
            Welcome to{" "}
            <span className="bg-gradient-primary bg-clip-text text-transparent">Super English</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            תרגול חכם, משוב מיידי ולמידה עצמית — הכל במקום אחד, גם כשאין אינטרנט.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" />
            בחר מודול לתרגול
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {enabled.map((m, i) => (
              <Link
                key={m}
                to={`/module/${m}`}
                className="group relative overflow-hidden rounded-2xl p-6 bg-card border border-border shadow-soft hover:shadow-elegant transition-all hover:-translate-y-1 animate-pop-in"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${moduleColors[m]} opacity-10 group-hover:opacity-20 transition-opacity`} />
                <div className="relative">
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${moduleColors[m]} flex items-center justify-center mb-4 shadow-soft text-2xl font-extrabold text-white`}>
                    {m}
                  </div>
                  <div className="font-bold text-lg mb-1">Module {m}</div>
                  <div className="text-sm text-muted-foreground flex items-center gap-1">
                    התחל תרגול <ArrowLeft className="w-3 h-3" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
