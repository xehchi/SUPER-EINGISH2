import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { loadSettings } from "@/lib/settings";

export default function About() {
  const s = loadSettings();
  return (
    <div className="min-h-screen flex flex-col bg-gradient-soft">
      <Header />
      <main id="main" className="container mx-auto px-4 py-12 max-w-3xl flex-1" dir="ltr">
        <article
          className="bg-card rounded-2xl p-8 shadow-soft border border-border leading-relaxed text-foreground prose max-w-none animate-slide-up
            prose-h1:text-center prose-h1:text-primary prose-h1:font-extrabold
            prose-headings:text-foreground prose-strong:text-foreground prose-a:text-primary"
          style={{ ['--tw-prose-headings' as any]: 'hsl(var(--primary))' }}
        >
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{s.aboutContent}</ReactMarkdown>
        </article>
      </main>
      <Footer />
    </div>
  );
}
