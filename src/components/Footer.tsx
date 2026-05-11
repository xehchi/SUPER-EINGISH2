import { Link } from "react-router-dom";
import { Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-border mt-auto py-3 bg-card/70 backdrop-blur">
      <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm">
        <div className="flex items-center gap-2 text-muted-foreground">
          <span>© {new Date().getFullYear()} Super English</span>
          <span className="hidden sm:inline">·</span>
          <span className="flex items-center gap-1">
            <Heart className="w-3 h-3 text-primary" />
            פותח על ידי <span className="font-bold text-foreground">א. סקיבין</span>
            <a href="tel:0556768815" className="text-primary hover:underline" dir="ltr">055-6768815</a>
          </span>
        </div>
        <nav className="flex items-center gap-1" aria-label="ניווט תחתון">
          <Link to="/" className="px-3 py-1 rounded-full hover:bg-accent font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Home</Link>
          <Link to="/about" className="px-3 py-1 rounded-full hover:bg-accent font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">About</Link>
          <Link to="/recommends" className="px-3 py-1 rounded-full hover:bg-accent font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Recommendations</Link>
        </nav>
      </div>
    </footer>
  );
}
