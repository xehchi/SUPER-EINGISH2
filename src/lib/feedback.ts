import confetti from "canvas-confetti";

export function fireConfetti() {
  confetti({
    particleCount: 100,
    spread: 75,
    origin: { y: 0.7 },
    colors: ["#7AC74F", "#A5E66B", "#FFFFFF", "#4CAF50"],
  });
}

export function bigConfetti() {
  const end = Date.now() + 800;
  (function frame() {
    confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0 }, colors: ["#7AC74F", "#A5E66B"] });
    confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1 }, colors: ["#7AC74F", "#A5E66B"] });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}

export function pickRandom<T>(arr: T[], fallback: T): T {
  if (!arr || arr.length === 0) return fallback;
  return arr[Math.floor(Math.random() * arr.length)];
}
