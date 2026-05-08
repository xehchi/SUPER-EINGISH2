import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t border-border mt-16 py-8 bg-card/50 backdrop-blur">
      <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-sm text-muted-foreground">© {new Date().getFullYear()} Super English</div>
        <nav className="flex items-center gap-2" aria-label="ניווט תחתון">
          <Link to="/" className="px-3 py-1 rounded-full hover:bg-accent text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Home</Link>
          <Link to="/about" className="px-3 py-1 rounded-full hover:bg-accent text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">About</Link>
          <Link to="/recommends" className="px-3 py-1 rounded-full hover:bg-accent text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Recommendations</Link>
        </nav>
      </div>
    </footer>
  );
}
