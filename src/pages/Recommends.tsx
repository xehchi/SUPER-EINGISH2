import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { loadSettings } from "@/lib/settings";
import { Quote } from "lucide-react";

export default function Recommends() {
  const s = loadSettings();
  return (
    <div className="min-h-screen flex flex-col bg-gradient-soft">
      <Header />
      <main id="main" className="container mx-auto px-4 py-12 max-w-4xl flex-1">
        <h1 className="text-4xl font-extrabold mb-8 text-gradient-primary text-center" dir="ltr">Recommendations</h1>
        <div className="grid md:grid-cols-2 gap-6">
          {s.recommendations.map((r, i) => (
            <div
              key={r.id}
              className="bg-card rounded-2xl p-6 shadow-soft border border-border hover:shadow-elegant transition-all animate-pop-in"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <Quote className="w-8 h-8 text-primary mb-3" />
              <p className="text-foreground/90 leading-relaxed mb-4">"{r.text}"</p>
              <div className="border-t border-border pt-3">
                <div className="font-bold text-foreground">{r.name}</div>
                <div className="text-sm text-muted-foreground">{r.role}</div>
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
