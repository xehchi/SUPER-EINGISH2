import { useEffect, useMemo } from "react";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import { loadSettings } from "@/lib/settings";

let inited = false;
export default function ParticleBg({ variant = "leaves" }: { variant?: "leaves" | "sparkles" | "clouds" }) {
  const enabled = loadSettings().theme?.particlesEnabled !== false;
  useEffect(() => {
    if (inited || !enabled) return;
    inited = true;
    initParticlesEngine(async (engine) => { await loadSlim(engine); });
  }, [enabled]);
  if (!enabled) return null;

  const options = useMemo<any>(() => {
    if (variant === "clouds") {
      return {
        fullScreen: { enable: false },
        background: { color: "transparent" },
        fpsLimit: 30,
        particles: {
          number: { value: 8 },
          shape: { type: "circle" },
          color: { value: "#ffffff" },
          opacity: { value: 0.7 },
          size: { value: { min: 40, max: 100 } },
          move: { enable: true, speed: 0.4, direction: "right", outModes: "out" },
        },
        detectRetina: false,
      };
    }
    return {
      fullScreen: { enable: false },
      background: { color: "transparent" },
      fpsLimit: 40,
      particles: {
        number: { value: variant === "sparkles" ? 30 : 18 },
        color: { value: variant === "sparkles" ? ["#a3e635", "#22c55e", "#facc15"] : ["#22c55e", "#84cc16"] },
        shape: { type: "circle" },
        opacity: { value: { min: 0.2, max: 0.6 } },
        size: { value: { min: 2, max: 5 } },
        move: { enable: true, speed: 0.6, direction: "top", outModes: "out", random: true },
      },
      detectRetina: false,
    };
  }, [variant]);

  return <Particles id={`bg-${variant}`} options={options} className="absolute inset-0 -z-10 pointer-events-none" />;
}
