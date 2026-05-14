import Header from "@/components/Header";
import { Link } from "react-router-dom";
import { loadSettings, ModuleId } from "@/lib/settings";
import { BookOpen, ChevronRight, Heart } from "lucide-react";

const ORDER: ModuleId[] = ["A", "C", "E", "G"];

export default function Home() {
  const s = loadSettings();
  const enabled = ORDER.filter((k) => s.modules[k]?.enabled);

  return (
    <div className="min-h-screen flex flex-col bg-background relative overflow-hidden">
      <Header />

      {/* Subtle decorative shapes — minimalist, mature */}
      <div aria-hidden className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -bottom-40 -left-32 w-[28rem] h-[28rem] rounded-full bg-muted blur-3xl" />
      </div>

      <main id="main" className="container mx-auto px-4 py-12 md:py-20 flex-1 flex flex-col justify-center">
        <section className="text-center mb-14 md:mb-20 animate-slide-up max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-card text-muted-foreground text-xs font-medium mb-6 tracking-wide uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            Interactive English Bagrut
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-5 text-foreground">
            Welcome to <span className="text-primary">Super English</span>
          </h1>
          <p dir="rtl" className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            תרגול חכם, משוב מיידי ולמידה עצמית — הכל במקום אחד.
          </p>
        </section>

        <section>
          <h2 className="text-sm font-semibold mb-6 flex items-center justify-center gap-2 text-center text-muted-foreground uppercase tracking-widest">
            <BookOpen className="w-4 h-4 text-primary" /> Choose Module
          </h2>
          <div dir="ltr" className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {enabled.map((m, i) => (
              <Link
                key={m}
                to={`/module/${m}`}
                aria-label={`Module ${m}`}
                className="group relative rounded-2xl p-6 bg-card border border-border shadow-soft hover:shadow-elegant hover:-translate-y-1 hover:border-primary/40 transition-all animate-pop-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4 text-xl font-extrabold group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  {m}
                </div>
                <div className="font-semibold text-base mb-1 text-foreground">Module {m}</div>
                <div className="text-xs text-muted-foreground flex items-center gap-1">
                  Start <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        <div className="mt-16 text-center text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Heart className="w-3 h-3 text-primary" /> פותח על ידי <strong className="text-foreground">א. סקיבין</strong>
            <a href="tel:0556768815" className="text-primary hover:underline ml-1" dir="ltr">055-6768815</a>
          </span>
        </div>
      </main>
    </div>
  );
}
