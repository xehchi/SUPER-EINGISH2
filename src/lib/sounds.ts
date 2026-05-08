// Lightweight Web Audio sound effects (no external assets, fully offline).
// Toggleable via admin settings.
let ctx: AudioContext | null = null;
function getCtx() {
  if (!ctx) {
    const C = (window.AudioContext || (window as any).webkitAudioContext);
    ctx = C ? new C() : null;
  }
  return ctx;
}

let enabled = true;
export function setSoundsEnabled(v: boolean) { enabled = v; }
export function getSoundsEnabled() { return enabled; }

function tone(freq: number, duration: number, type: OscillatorType = "sine", gain = 0.18) {
  const ac = getCtx();
  if (!ac || !enabled) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, ac.currentTime);
  g.gain.linearRampToValueAtTime(gain, ac.currentTime + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + duration);
  osc.connect(g).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + duration + 0.05);
}

export function playCorrect() {
  tone(660, 0.12, "triangle");
  setTimeout(() => tone(880, 0.18, "triangle"), 90);
}

export function playWrong() {
  tone(220, 0.18, "sawtooth", 0.15);
  setTimeout(() => tone(160, 0.22, "sawtooth", 0.15), 120);
}

export function playPop() { tone(520, 0.08, "sine", 0.12); }
export function playWin() {
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.18, "triangle"), i * 100));
}
