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
      <main id="main" className="container mx-auto px-4 py-12 max-w-3xl flex-1">
        <h1 className="text-4xl font-extrabold mb-6 text-gradient-primary text-center" dir="ltr">About</h1>
        <article className="bg-card rounded-2xl p-8 shadow-soft border border-border leading-relaxed text-foreground prose prose-headings:text-foreground prose-strong:text-foreground prose-a:text-primary max-w-none">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{s.aboutContent}</ReactMarkdown>
        </article>
      </main>
      <Footer />
    </div>
  );
}
