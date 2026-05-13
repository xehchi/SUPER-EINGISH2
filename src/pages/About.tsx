import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Link } from "react-router-dom";
import { loadSettings } from "@/lib/settings";
import { Button } from "@/components/ui/button";
import EnHeader from "@/components/EnHeader";

export default function About() {
  const s = loadSettings();
  return (
    <div className="min-h-screen flex flex-col bg-gradient-soft">
      <Header />
      <main id="main" className="container mx-auto px-4 py-12 max-w-3xl flex-1" dir="ltr">
        <EnHeader as="h1" className="text-5xl mb-6 text-gradient-primary animate-pop-in">About</EnHeader>
        <article className="bg-card rounded-2xl p-8 shadow-soft border border-border leading-relaxed text-foreground prose prose-headings:text-foreground prose-strong:text-foreground prose-a:text-primary max-w-none animate-slide-up">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{s.aboutContent}</ReactMarkdown>
        </article>
        <div className="text-center mt-8 animate-pop-in">
          <Link to="/">
            <Button size="lg" className="rounded-full text-lg px-8 shadow-elegant animate-pulse-glow">Yes, I am!</Button>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
