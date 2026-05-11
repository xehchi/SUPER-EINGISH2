import { Link, useLocation } from "react-router-dom";
import { GraduationCap, Home, Info, Star } from "lucide-react";

export default function Header() {
  const { pathname } = useLocation();
  const link = (to: string, label: string, Icon: any) => {
    const active = pathname === to;
    return (
      <Link
        key={to}
        to={to}
        aria-current={active ? "page" : undefined}
        className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
          active ? "bg-primary text-primary-foreground shadow-soft" : "text-foreground/80 hover:text-foreground hover:bg-accent"
        }`}
      >
        <Icon className="w-4 h-4" />
        <span className="hidden sm:inline">{label}</span>
      </Link>
    );
  };
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-primary focus:text-primary-foreground focus:px-4 focus:py-2 focus:rounded-md">דלג לתוכן</a>
      <header className="sticky top-0 z-40 backdrop-blur-lg bg-background/70 border-b border-border">
        <div className="container mx-auto flex items-center justify-between py-3 px-4">
          <Link to="/" className="flex items-center gap-2 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md">
            <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-soft group-hover:scale-110 transition-transform animate-pulse-glow">
              <GraduationCap className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="font-extrabold text-lg tracking-tight">Super English</span>
          </Link>
          <nav className="flex items-center gap-1" aria-label="ניווט ראשי">
            {link("/", "Home", Home)}
            {link("/about", "About", Info)}
            {link("/recommends", "Recommendations", Star)}
            {/* Admin is intentionally hidden — access via /admin URL only */}
          </nav>
        </div>
      </header>
    </>
  );
}
