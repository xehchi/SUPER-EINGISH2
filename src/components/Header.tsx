import { Link, useLocation } from "react-router-dom";
import { GraduationCap, Home, Info, Star } from "lucide-react";

export default function Header() {
  const { pathname } = useLocation();
  const link = (to: string, label: string, Icon: any) => {
    const active = pathname === to;
    return (
      <Link
        to={to}
        className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-all ${
          active ? "bg-primary text-primary-foreground shadow-soft" : "text-foreground/70 hover:text-foreground hover:bg-accent"
        }`}
      >
        <Icon className="w-4 h-4" />
        <span className="hidden sm:inline">{label}</span>
      </Link>
    );
  };
  return (
    <header className="sticky top-0 z-40 backdrop-blur-lg bg-background/80 border-b border-border">
      <div className="container mx-auto flex items-center justify-between py-3 px-4">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-soft group-hover:scale-110 transition-transform">
            <GraduationCap className="w-6 h-6 text-primary-foreground" />
          </div>
          <span className="font-extrabold text-lg tracking-tight">Super English</span>
        </Link>
        <nav className="flex items-center gap-1">
          {link("/", "Home", Home)}
          {link("/about", "About", Info)}
          {link("/recommends", "Recommends", Star)}
        </nav>
      </div>
    </header>
  );
}
