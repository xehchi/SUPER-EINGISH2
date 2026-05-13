import { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "./pages/Home";
import About from "./pages/About";
import Recommends from "./pages/Recommends";
import ModulePage from "./pages/ModulePage";
import Admin from "./pages/Admin";
import GamesHub from "./pages/games/GamesHub";
import BalloonsGame from "./pages/games/BalloonsGame";
import PuzzleGame from "./pages/games/PuzzleGame";
import SwipeGame from "./pages/games/SwipeGame";
import NotFound from "./pages/NotFound.tsx";
import { initSettings, loadSettings } from "./lib/settings";
import { applyFromSettings } from "./lib/theme";
import BootSplash from "./components/BootSplash";

const queryClient = new QueryClient();

const App = () => {
  const [ready, setReady] = useState(false);
  const [splashDone, setSplashDone] = useState(false);
  useEffect(() => {
    initSettings()
      .then((s) => applyFromSettings(s))
      .finally(() => setReady(true));
    // Re-fetch settings when window regains focus → keeps multi-browser sessions in sync
    const onFocus = async () => {
      try {
        const s = await initSettings();
        applyFromSettings(s);
      } catch {}
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        {(!ready || !splashDone) && <BootSplash onDone={() => setSplashDone(true)} />}
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/recommends" element={<Recommends />} />
            <Route path="/module/:id" element={<ModulePage />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/module/:id/games" element={<GamesHub />} />
            <Route path="/module/:id/games/balloons" element={<BalloonsGame />} />
            <Route path="/module/:id/games/puzzle" element={<PuzzleGame />} />
            <Route path="/module/:id/games/swipe" element={<SwipeGame />} />
            {/* legacy routes */}
            <Route path="/games" element={<GamesHub />} />
            <Route path="/games/balloons" element={<BalloonsGame />} />
            <Route path="/games/puzzle" element={<PuzzleGame />} />
            <Route path="/games/swipe" element={<SwipeGame />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
