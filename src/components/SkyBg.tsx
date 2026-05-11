// Calm sunset sky with slowly drifting clouds. Pure CSS+SVG, no WebGL.
// Performance-friendly (3 SVG clouds, transform-only animations).
import { useMemo } from "react";

interface Props {
  variant?: "sunset" | "day" | "soft";
  className?: string;
}

export default function SkyBg({ variant = "sunset", className = "" }: Props) {
  const gradient = useMemo(() => {
    if (variant === "day") return "linear-gradient(180deg,#7dd3fc 0%,#bae6fd 50%,#e0f2fe 100%)";
    if (variant === "soft") return "linear-gradient(180deg,#fef3c7 0%,#fde68a 40%,#fbcfe8 100%)";
    // sunset (default): blue -> peach -> pink -> warm gold
    return "linear-gradient(180deg, hsl(218 80% 65%) 0%, hsl(28 90% 75%) 45%, hsl(340 85% 80%) 75%, hsl(40 95% 80%) 100%)";
  }, [variant]);

  // Sun glow at horizon
  return (
    <div className={`absolute inset-0 -z-10 overflow-hidden pointer-events-none ${className}`} aria-hidden>
      <div className="absolute inset-0" style={{ background: gradient }} />
      {/* Sun */}
      <div className="absolute" style={{
        bottom: "12%", left: "50%", transform: "translateX(-50%)",
        width: 280, height: 280, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(255,237,180,.95) 0%, rgba(255,200,140,.6) 30%, transparent 70%)",
        filter: "blur(2px)",
      }} />
      {/* Drifting clouds */}
      {[
        { top: "10%", scale: 1.0, dur: 70, delay: 0, opacity: 0.85 },
        { top: "22%", scale: 1.4, dur: 95, delay: -25, opacity: 0.7 },
        { top: "38%", scale: 0.8, dur: 55, delay: -10, opacity: 0.8 },
        { top: "55%", scale: 1.1, dur: 110, delay: -50, opacity: 0.6 },
      ].map((c, i) => (
        <div key={i} className="absolute" style={{
          top: c.top, left: 0,
          animation: `drift-cloud ${c.dur}s linear ${c.delay}s infinite`,
          opacity: c.opacity,
          transform: `scale(${c.scale})`,
        }}>
          <Cloud />
        </div>
      ))}
    </div>
  );
}

function Cloud() {
  return (
    <svg width="180" height="70" viewBox="0 0 180 70" fill="white" style={{ filter: "drop-shadow(0 8px 12px rgba(0,0,0,.08))" }}>
      <ellipse cx="40" cy="45" rx="30" ry="22" />
      <ellipse cx="75" cy="35" rx="35" ry="28" />
      <ellipse cx="115" cy="40" rx="32" ry="25" />
      <ellipse cx="150" cy="48" rx="25" ry="18" />
    </svg>
  );
}
