import Header from "@/components/Header";
import { loadSettings } from "@/lib/settings";

export default function About() {
  const s = loadSettings();
  return (
    <div className="min-h-screen bg-gradient-soft">
      <Header />
      <main className="container mx-auto px-4 py-12 max-w-3xl">
        <h1 className="text-4xl font-extrabold mb-6 bg-gradient-primary bg-clip-text text-transparent">About Us</h1>
        <article className="bg-card rounded-2xl p-8 shadow-soft border border-border whitespace-pre-wrap leading-relaxed text-foreground/90">
          {s.aboutContent}
        </article>
      </main>
    </div>
  );
}
