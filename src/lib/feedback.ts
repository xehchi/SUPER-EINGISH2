// Upgraded celebration effects — fireworks + star rain + radiant glow.
// Uses canvas-confetti's shape & color systems for richer visuals than the
// stock confetti. All effects respect reduced-motion preference.
import confetti from "canvas-confetti";

const reduced = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const PALETTE = ["#22c55e", "#84cc16", "#facc15", "#f59e0b", "#ec4899", "#3b82f6", "#ffffff"];

// Single celebration: small fireworks burst + sparkle stars
export function fireConfetti() {
  if (reduced()) return;
  // burst from below center
  confetti({
    particleCount: 60,
    spread: 80,
    startVelocity: 45,
    origin: { x: 0.5, y: 0.75 },
    colors: PALETTE,
    shapes: ["star", "circle"],
    scalar: 0.9,
    ticks: 120,
  });
  // sparkle rain from top
  confetti({
    particleCount: 25,
    spread: 180,
    startVelocity: 12,
    gravity: 0.5,
    origin: { x: 0.5, y: 0 },
    colors: ["#fde68a", "#fff7ed", "#ffffff"],
    shapes: ["star"],
    scalar: 0.8,
    ticks: 220,
  });
}

// Big celebration: multiple fireworks + glow pulse + star rain over ~1.5s
export function bigConfetti() {
  if (reduced()) {
    fireConfetti();
    return;
  }
  // glow pulse overlay
  glowPulse();
  // 3 firework bursts at different positions
  const bursts = [
    { x: 0.2, y: 0.5, delay: 0 },
    { x: 0.8, y: 0.55, delay: 200 },
    { x: 0.5, y: 0.4, delay: 400 },
  ];
  bursts.forEach(({ x, y, delay }) =>
    setTimeout(() => {
      confetti({
        particleCount: 90,
        spread: 360,
        startVelocity: 35,
        origin: { x, y },
        colors: PALETTE,
        shapes: ["star", "circle"],
        scalar: 1,
        ticks: 200,
      });
    }, delay)
  );
  // continuous star rain from top for ~1.4s
  const end = Date.now() + 1400;
  (function rain() {
    confetti({
      particleCount: 6,
      angle: 270,
      spread: 120,
      startVelocity: 8,
      gravity: 0.55,
      origin: { x: Math.random(), y: 0 },
      colors: ["#fde68a", "#fef9c3", "#ffffff", "#fbcfe8"],
      shapes: ["star"],
      scalar: 0.7,
      ticks: 180,
    });
    if (Date.now() < end) requestAnimationFrame(rain);
  })();
}

// Radiant golden halo that fades over ~700ms
function glowPulse() {
  const el = document.createElement("div");
  el.style.cssText = `position:fixed;inset:0;z-index:9998;pointer-events:none;
    background:radial-gradient(circle at 50% 55%, rgba(253,224,71,.55), rgba(253,224,71,.0) 55%);
    opacity:0;transition:opacity .25s ease-out;mix-blend-mode:screen`;
  document.body.appendChild(el);
  requestAnimationFrame(() => { el.style.opacity = "1"; });
  setTimeout(() => { el.style.opacity = "0"; }, 350);
  setTimeout(() => { el.remove(); }, 800);
}

export function pickRandom<T>(arr: T[], fallback: T): T {
  if (!arr || arr.length === 0) return fallback;
  return arr[Math.floor(Math.random() * arr.length)];
}
