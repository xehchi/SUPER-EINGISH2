import { useEffect } from "react";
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
import NotFound from "./pages/NotFound.tsx";
import { initSettings } from "./lib/settings";

const queryClient = new QueryClient();

const App = () => {
  useEffect(() => { initSettings(); }, []);
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/recommends" element={<Recommends />} />
            <Route path="/module/:id" element={<ModulePage />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/games" element={<GamesHub />} />
            <Route path="/games/balloons" element={<BalloonsGame />} />
            <Route path="/games/puzzle" element={<PuzzleGame />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
