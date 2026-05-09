// Animated boot splash shown before the app finishes initialising settings.
// Designed to be visible for ~1.2s minimum so the message is readable, even if
// settings load instantly from local cache.
import { useEffect, useState } from "react";
import { GraduationCap, Sparkles } from "lucide-react";

export default function BootSplash({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    const t1 = setTimeout(() => setLeaving(true), 1500);
    const t2 = setTimeout(onDone, 2000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [onDone]);

  return (
    <div className={`fixed inset-0 z-[200] flex items-center justify-center bg-gradient-hero transition-opacity duration-500 ${leaving ? "opacity-0 pointer-events-none" : "opacity-100"}`}>
      <div className="absolute inset-0 overflow-hidden">
        {Array.from({ length: 18 }).map((_, i) => (
          <span
            key={i}
            className="absolute block rounded-full bg-white/40"
            style={{
              width: 6 + (i % 4) * 6,
              height: 6 + (i % 4) * 6,
              left: `${(i * 53) % 100}%`,
              top: `${(i * 37) % 100}%`,
              animation: `float ${3 + (i % 5)}s ease-in-out ${i * 0.15}s infinite`,
            }}
          />
        ))}
      </div>
      <div className="relative text-center text-white px-6 animate-pop-in">
        <div className="mx-auto w-24 h-24 rounded-3xl bg-white/20 backdrop-blur flex items-center justify-center mb-6 shadow-elegant animate-float">
          <GraduationCap className="w-12 h-12" />
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-white/20 backdrop-blur text-sm font-medium mb-4">
          <Sparkles className="w-4 h-4" /> Super English
        </div>
        <h1 className="text-3xl md:text-5xl font-extrabold mb-2 drop-shadow-lg">
          אנו מתכוננים לתלמידות חרוצות כמותכן
        </h1>
        <p className="opacity-90 text-base md:text-lg">טוענים את הלומדה...</p>
        <div className="mt-6 mx-auto w-48 h-1.5 rounded-full bg-white/20 overflow-hidden">
          <div className="h-full bg-white animate-[loadbar_1.6s_ease-in-out_infinite]" style={{ width: "40%" }} />
        </div>
      </div>
      <style>{`@keyframes loadbar { 0%{transform:translateX(-100%)} 100%{transform:translateX(300%)} }`}</style>
    </div>
  );
}
