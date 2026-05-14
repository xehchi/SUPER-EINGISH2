import { useState, useEffect, useMemo, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { loadSettings, loadProgress, markStage, ModuleId, ModuleProgress, allModuleStagesDone, saveProgress } from "@/lib/settings";
import { apiGetFile } from "@/lib/api";
import { fireConfetti, bigConfetti, pickRandom } from "@/lib/feedback";
import { Award, Check, ChevronRight, RefreshCw, ArrowRight, Gamepad2, FileX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { openCertificate } from "@/lib/certificate";
import { playCorrect, playWrong, playWin, setSoundsEnabled } from "@/lib/sounds";
import { isAnswerCloseEnough } from "@/lib/fuzzy";
import * as XLSX from "xlsx";

type Stage = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export default function ModulePage() {
  const { id } = useParams<{ id: string }>();
  const moduleId = (id?.toUpperCase() as ModuleId) || "A";
  const navigate = useNavigate();
  const settings = useMemo(() => loadSettings(), []);
  const config = settings.modules[moduleId];
  const [stage, setStage] = useState<Stage>(1);
  const [progress, setProgress] = useState<ModuleProgress>(() => loadProgress()[moduleId]);
  const [hasPdf, setHasPdf] = useState<boolean | null>(null);

  useEffect(() => { setSoundsEnabled(settings.soundsEnabled); }, [settings.soundsEnabled]);
  useEffect(() => { apiGetFile(`module_${moduleId}_pdf`).then((d) => setHasPdf(!!d)); }, [moduleId]);

  if (!config || !config.enabled) {
    return (
      <div className="min-h-screen bg-gradient-soft">
        <Header />
        <div className="container py-12 text-center">
          <p className="text-muted-foreground">המודול אינו זמין.</p>
          <Link to="/" className="text-primary underline">חזרה לדף הבית</Link>
        </div>
      </div>
    );
  }

  const refresh = () => setProgress(loadProgress()[moduleId]);
  const complete = (st: keyof ModuleProgress, next: Stage) => { markStage(moduleId, st); refresh(); setStage(next); };
  const showCert = () => openCertificate(moduleId, progress, settings);

  const goNextFromStage1 = () => {
    markStage(moduleId, "stage1"); refresh();
    if (hasPdf) setStage(2);
    else { markStage(moduleId, "stage2"); refresh(); setStage(3); }
  };

  useEffect(() => {
    if (allModuleStagesDone(moduleId)) {
      const all = loadProgress(); all[moduleId].gamesUnlocked = true; saveProgress(all);
    }
  }, [progress, moduleId]);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-soft">
      <Header />
      <main id="main" className="container mx-auto px-4 py-6 flex-1">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center text-white font-extrabold text-xl shadow-soft animate-pulse-glow">{moduleId}</div>
            <div>
              <div className="text-xs text-muted-foreground">Module</div>
              <div className="font-bold text-foreground">{moduleId}</div>
            </div>
          </div>
          <Button onClick={showCert} variant="outline" className="gap-2">
            <Award className="w-4 h-4" /> צפה בתעודה
          </Button>
        </div>

        <div className="bg-card rounded-2xl border border-border shadow-soft p-6 md:p-10 min-h-[60vh] animate-pop-in" key={stage}>
          {stage === 1 && <Stage1 config={config} onNext={goNextFromStage1} />}
          {stage === 2 && hasPdf && <Stage2 moduleId={moduleId} onNext={() => complete("stage2", 3)} onBack={() => setStage(3)} />}
          {stage === 3 && <Stage3 moduleId={moduleId} config={config} progress={progress} onSelect={setStage} onCert={showCert} navigate={navigate} />}
          {stage === 4 && <Stage4 settings={settings} config={config} onNext={() => complete("stage4", 3)} onBack={() => setStage(3)} />}
          {stage === 5 && <Stage5 settings={settings} config={config} onNext={() => complete("stage5", 3)} onBack={() => setStage(3)} />}
          {stage === 6 && <StageQuiz a5 settings={settings} onNext={() => complete("stage6", 3)} onBack={() => setStage(3)} title="Read the first and last stanzas — try to understand the text's idea" titleHe="קראו את הבית הראשון והאחרון, נסו להבין את רעיון הטקסט" body={config.stage6.bodyText} questions={config.stage6.questions} />}
          {stage === 7 && <Stage7View settings={settings} config={config} onNext={() => complete("stage7", 3)} onBack={() => setStage(3)} />}
          {stage === 8 && <Stage8 onNext={() => complete("stage8", 3)} onBack={() => setStage(3)} />}
        </div>
      </main>
      <Footer />
    </div>
  );
}

function BackBtn({ onBack }: { onBack: () => void }) {
  return (
    <Button onClick={onBack} variant="ghost" size="sm" className="gap-1 text-muted-foreground hover:text-foreground">
      <ArrowRight className="w-4 h-4" /> חזרה לאינדקס
    </Button>
  );
}

function Stage1({ config, onNext }: any) {
  return (
    <div className="relative flex flex-col items-center justify-center text-center gap-8 py-20 min-h-[50vh]">
      {/* Subtle decorative notebook + pen icon (mature, not childish) */}
      <div aria-hidden className="relative mb-2 animate-slide-up">
        <svg width="92" height="92" viewBox="0 0 92 92" fill="none" className="opacity-90">
          <rect x="14" y="12" width="56" height="68" rx="6" fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth="2" />
          <line x1="22" y1="28" x2="58" y2="28" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="22" y1="38" x2="62" y2="38" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="22" y1="48" x2="50" y2="48" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" strokeLinecap="round" />
          <g className="animate-float" style={{ transformOrigin: "60px 60px" }}>
            <rect x="56" y="40" width="6" height="38" rx="2" transform="rotate(35 56 40)" fill="hsl(var(--primary))" />
            <polygon points="78,72 84,76 80,82" fill="hsl(var(--foreground))" />
          </g>
        </svg>
      </div>

      <h2 className="text-3xl md:text-5xl font-extrabold text-foreground tracking-tight animate-slide-up">
        Are you ready?
      </h2>

      <Button
        onClick={onNext}
        size="lg"
        className="rounded-xl text-base px-10 py-6 shadow-soft hover:shadow-elegant transition-all"
      >
        Yes, I am
      </Button>

      {/* Minimalist floating bubbles on sides */}
      <div aria-hidden className="absolute left-6 top-1/3 w-3 h-3 rounded-full bg-primary/40 animate-float" />
      <div aria-hidden className="absolute right-10 top-1/4 w-2 h-2 rounded-full bg-primary/30 animate-float-slow" />
      <div aria-hidden className="absolute left-12 bottom-10 w-2 h-2 rounded-full bg-muted-foreground/30 animate-float-slow" />
      <div aria-hidden className="absolute right-6 bottom-16 w-3 h-3 rounded-full bg-primary/20 animate-float" />
    </div>
  );
}

function Stage2({ moduleId, onNext, onBack }: any) {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [paused, setPaused] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    let url: string | null = null;
    (async () => {
      try {
        const data = await apiGetFile(`module_${moduleId}_pdf`);
        if (data) {
          const blob = data instanceof Blob ? data : new Blob([data], { type: "application/pdf" });
          url = URL.createObjectURL(blob);
          setPdfUrl(url);
        } else setError(true);
      } catch { setError(true); }
    })();
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [moduleId]);

  // Auto-scroll the PDF iframe (same-origin blob → window scroll is accessible)
  useEffect(() => {
    if (!pdfUrl) return;
    const interval = setInterval(() => {
      if (paused) return;
      const f = iframeRef.current;
      try {
        const w = f?.contentWindow as any;
        if (!w) return;
        const doc = w.document;
        const scroller = doc?.scrollingElement || doc?.documentElement || doc?.body;
        if (!scroller) return;
        const max = scroller.scrollHeight - scroller.clientHeight;
        if (scroller.scrollTop >= max - 1) scroller.scrollTop = 0;
        else scroller.scrollTop += 1.2;
      } catch { /* cross-origin guard */ }
    }, 40);
    return () => clearInterval(interval);
  }, [pdfUrl, paused]);

  return (
    <div className="flex flex-col items-center animate-slide-up">
      <div className="w-full flex items-center justify-between mb-4 gap-2 flex-wrap">
        <h2 className="text-2xl md:text-3xl font-extrabold text-foreground flex-1 text-center text-gradient-primary animate-float">בגרות לדוגמה</h2>
        <BackBtn onBack={onBack} />
      </div>
      <div
        className="w-full max-w-5xl mx-auto bg-gradient-to-br from-muted to-card rounded-2xl overflow-hidden border-2 border-primary/20 shadow-elegant flex items-center justify-center animate-pop-in"
        style={{ height: "65vh" }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        {error || !pdfUrl ? (
          <div className="text-center text-muted-foreground p-6 animate-pop-in">
            <FileX className="w-14 h-14 mx-auto mb-3 opacity-60 animate-float" />
            <div className="font-bold text-lg mb-1">לא נמצא קובץ PDF</div>
            <div className="text-sm">העלה קובץ בגרות בממשק הניהול ל-Module {moduleId}.</div>
          </div>
        ) : (
          <iframe
            ref={(el) => { iframeRef.current = el; }}
            src={pdfUrl + "#toolbar=0&navpanes=0&view=FitH"}
            title="exam"
            className="w-full h-full"
          />
        )}
      </div>
      <div className="text-xs text-muted-foreground mt-2">גלילה אוטומטית — העבירי את העכבר על הקובץ כדי להשהות</div>
      <div className="w-full flex justify-end mt-6">
        <Button onClick={onNext} size="lg" className="rounded-full shadow-elegant animate-pulse-glow">Next <ChevronRight className="w-4 h-4 mr-1" /></Button>
      </div>
    </div>
  );
}

function Stage3({ moduleId, config, progress, onSelect, onCert, navigate }: any) {
  const items: { stage: Stage; key: keyof ModuleProgress; label: string; trans: string }[] = [
    { stage: 4, key: "stage4", label: config.stage4.buttonLabel, trans: config.stage4.translation },
    { stage: 5, key: "stage5", label: config.stage5.buttonLabel, trans: config.stage5.translation },
    { stage: 6, key: "stage6", label: config.stage6.buttonLabel, trans: config.stage6.translation },
    { stage: 7, key: "stage7", label: config.stage7.buttonLabel, trans: config.stage7.translation },
  ];
  const summary = { stage: 8 as Stage, key: "stage8" as keyof ModuleProgress, label: "Summary of tips.", trans: "סיכום הטיפים" };
  const allItems = [...items, summary];
  const allDone = allItems.every((i) => progress[i.key]);
  const settings = loadSettings();
  const gamesEnabled = settings.modules[moduleId as ModuleId].games?.enabled !== false;
  return (
    <div>
      <h2 className="text-2xl md:text-3xl font-extrabold text-center mb-8 text-foreground">{config.indexTitle}</h2>
      <div className="grid md:grid-cols-2 gap-4">
        {items.map((it, i) => {
          const done = progress[it.key];
          return (
            <button
              key={it.stage}
              onClick={() => onSelect(it.stage)}
              title={it.trans}
              className="group relative text-left p-5 rounded-xl border-2 border-border bg-card hover:border-primary hover:shadow-soft transition-all animate-pop-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring overflow-hidden"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-primary/5 group-hover:to-primary/10 transition-all" />
              <div className="relative flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-lg text-foreground">{it.label}</div>
                  <div className="text-xs text-muted-foreground opacity-70">{it.trans}</div>
                </div>
                {done ? (
                  <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-soft animate-pop-in"><Check className="w-5 h-5" /></div>
                ) : (
                  <div className="w-9 h-9 rounded-full border-2 border-border" />
                )}
              </div>
            </button>
          );
        })}
      </div>
      {/* Full-width Summary of tips button */}
      <button
        onClick={() => onSelect(summary.stage)}
        className="group relative mt-4 w-full text-center p-6 rounded-xl border-2 border-primary/40 bg-gradient-to-r from-primary/5 via-card to-primary/5 hover:border-primary hover:shadow-elegant transition-all animate-pop-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring overflow-hidden"
        title={summary.trans}
      >
        <div className="font-extrabold text-xl md:text-2xl text-foreground tracking-tight">{summary.label}</div>
        <div className="text-xs text-muted-foreground mt-1">{summary.trans}</div>
        {progress[summary.key] && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-soft"><Check className="w-5 h-5" /></div>
        )}
      </button>
      {allDone && (
        <div className="text-center mt-8 animate-pop-in flex flex-wrap justify-center gap-3">
          <Button onClick={onCert} size="lg" className="rounded-full gap-2 shadow-elegant">
            <Award className="w-5 h-5" /> סיימת! צפה בתעודה
          </Button>
          {gamesEnabled && (
            <Button onClick={() => navigate(`/module/${moduleId}/games`)} size="lg" variant="secondary" className="rounded-full gap-2 shadow-elegant">
              <Gamepad2 className="w-5 h-5" /> Practice — המשך תרגול
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function Stage4({ settings, config, onNext, onBack }: any) {
  const [sentences, setSentences] = useState<string[]>(settings.defaultSentences);
  const [compliments, setCompliments] = useState<string[]>(settings.defaultCompliments);
  const [current, setCurrent] = useState(() => pickRandom(settings.defaultSentences, ""));
  const [ideas, setIdeas] = useState<string[]>(["", "", "", ""]);
  const [feedback, setFeedback] = useState<string>("");
  const [celebrated, setCelebrated] = useState<boolean[]>([false, false, false, false]);

  useEffect(() => {
    (async () => {
      const data = await apiGetFile(`module_${config.id}_sentences`);
      if (data) {
        try {
          const wb = XLSX.read(data instanceof Blob ? await data.arrayBuffer() : data, { type: "array" });
          const sheet = wb.Sheets[wb.SheetNames[0]];
          const rows = XLSX.utils.sheet_to_json<any>(sheet, { header: 1 });
          const list = rows.flat().filter((x) => typeof x === "string" && x.trim());
          if (list.length) { setSentences(list); setCurrent(pickRandom(list, "")); }
        } catch {}
      }
      const cdata = await apiGetFile(`compliments`);
      if (cdata) {
        try {
          const wb = XLSX.read(cdata instanceof Blob ? await cdata.arrayBuffer() : cdata, { type: "array" });
          const list = XLSX.utils.sheet_to_json<any>(wb.Sheets[wb.SheetNames[0]], { header: 1 }).flat().filter((x: any) => typeof x === "string" && x.trim());
          if (list.length) setCompliments(list);
        } catch {}
      }
    })();
  }, [config.id]);

  const onBlur = (idx: number) => {
    if (celebrated[idx]) return;
    if (ideas[idx].trim().length >= 2) {
      const next = [...celebrated]; next[idx] = true; setCelebrated(next);
      setFeedback(pickRandom(compliments, "Excellent!")); fireConfetti(); playCorrect();
      setTimeout(() => setFeedback(""), 1800);
    }
  };

  const another = () => { setIdeas(["", "", "", ""]); setCelebrated([false, false, false, false]); setCurrent(pickRandom(sentences, "")); };

  return (
    <div>
      <div className="flex items-center justify-between mb-4 gap-2 flex-wrap">
        <h2 className="text-xl md:text-2xl font-bold text-center flex-1 text-foreground">קראו את הכותרת הבאה וכתבו רעיונות למה עוסק הטקסט</h2>
        <BackBtn onBack={onBack} />
      </div>
      <div className="relative max-w-3xl mx-auto">
        <div className="grid grid-cols-3 gap-4 items-center">
          <textarea value={ideas[0]} onChange={(e) => { const n = [...ideas]; n[0] = e.target.value; setIdeas(n); }} onBlur={() => onBlur(0)} placeholder="רעיון..." className="p-3 rounded-xl border-2 border-border bg-background min-h-[80px] focus:border-primary outline-none transition-colors" />
          <div className="text-center p-6 rounded-2xl bg-gradient-primary text-primary-foreground shadow-elegant font-bold text-lg md:text-xl min-h-[120px] flex items-center justify-center animate-pulse-glow" dir="ltr">{current}</div>
          <textarea value={ideas[1]} onChange={(e) => { const n = [...ideas]; n[1] = e.target.value; setIdeas(n); }} onBlur={() => onBlur(1)} placeholder="רעיון..." className="p-3 rounded-xl border-2 border-border bg-background min-h-[80px] focus:border-primary outline-none transition-colors" />
          <textarea value={ideas[2]} onChange={(e) => { const n = [...ideas]; n[2] = e.target.value; setIdeas(n); }} onBlur={() => onBlur(2)} placeholder="רעיון..." className="p-3 rounded-xl border-2 border-border bg-background min-h-[80px] focus:border-primary outline-none transition-colors col-start-1" />
          <div />
          <textarea value={ideas[3]} onChange={(e) => { const n = [...ideas]; n[3] = e.target.value; setIdeas(n); }} onBlur={() => onBlur(3)} placeholder="רעיון..." className="p-3 rounded-xl border-2 border-border bg-background min-h-[80px] focus:border-primary outline-none transition-colors" />
        </div>
        {feedback && (
          <div className="absolute inset-x-0 -top-4 flex justify-center pointer-events-none">
            <div className="bg-primary text-primary-foreground px-5 py-2 rounded-full font-bold shadow-glow animate-pop-in">{feedback}</div>
          </div>
        )}
      </div>
      <div className="flex justify-between mt-8 gap-3 flex-wrap">
        <Button onClick={another} variant="outline" className="gap-2 rounded-full"><RefreshCw className="w-4 h-4" />דוגמה נוספת</Button>
        <Button onClick={onNext} className="rounded-full">Next <ChevronRight className="w-4 h-4 mr-1" /></Button>
      </div>
    </div>
  );
}

function Stage5({ settings, config, onNext, onBack }: any) {
  const [compliments, setCompliments] = useState<string[]>(settings.defaultCompliments);
  const [highlighted, setHighlighted] = useState<Set<string>>(new Set());
  const [feedback, setFeedback] = useState("");
  const [openAnswer, setOpenAnswer] = useState("");
  const [openOk, setOpenOk] = useState(false);
  const [openTried, setOpenTried] = useState(false);

  const targets: string[] = (config.stage5.wordsToHighlight as string[])
    .map((w) => w.trim()).filter(Boolean).map((w) => w.toLowerCase());

  useEffect(() => {
    (async () => {
      const cdata = await apiGetFile(`compliments`);
      if (cdata) {
        try {
          const wb = XLSX.read(cdata instanceof Blob ? await cdata.arrayBuffer() : cdata, { type: "array" });
          const list = XLSX.utils.sheet_to_json<any>(wb.Sheets[wb.SheetNames[0]], { header: 1 }).flat().filter((x: any) => typeof x === "string" && x.trim());
          if (list.length) setCompliments(list);
        } catch {}
      }
    })();
  }, []);

  const tokens = useMemo(() => {
    const raw = config.stage5.bodyText.split(/(\s+|[.,;:!?])/);
    const result: { text: string; key: string; isTarget: boolean }[] = [];
    let i = 0;
    while (i < raw.length) {
      let matched = false;
      for (let span = 7; span >= 1; span -= 2) {
        const slice = raw.slice(i, i + span).join("");
        const norm = slice.trim().toLowerCase().replace(/[.,;:!?]+$/, "");
        if (norm && targets.includes(norm)) { result.push({ text: slice, key: norm, isTarget: true }); i += span; matched = true; break; }
      }
      if (!matched) {
        const t = raw[i];
        const norm = t.toLowerCase().replace(/[^\w]/g, "");
        result.push({ text: t, key: norm, isTarget: norm ? targets.includes(norm) : false });
        i += 1;
      }
    }
    return result;
  }, [config.stage5.bodyText, targets.join("|")]);

  const allFound = targets.every((t) => highlighted.has(t));

  const handleClick = (tk: { key: string; isTarget: boolean }) => {
    if (!tk.key) return;
    if (tk.isTarget && !highlighted.has(tk.key)) {
      const next = new Set(highlighted); next.add(tk.key); setHighlighted(next);
      setFeedback(pickRandom(compliments, "Excellent!")); fireConfetti(); playCorrect();
      setTimeout(() => setFeedback(""), 1500);
    } else if (!tk.isTarget) playWrong();
  };

  const oq = config.stage5.openQuestion;
  const submitOpen = () => {
    setOpenTried(true);
    if (oq.type === "open") {
      const ok = isAnswerCloseEnough(openAnswer, oq.acceptableAnswers || []);
      if (ok) { setOpenOk(true); fireConfetti(); playCorrect(); setFeedback(pickRandom(compliments, "Excellent!")); setTimeout(() => setFeedback(""), 1600); }
      else { playWrong(); }
    }
  };
  const pickMcq = (idx: number) => {
    setOpenTried(true);
    if (idx === oq.correctIndex) { setOpenOk(true); fireConfetti(); playCorrect(); setFeedback(pickRandom(compliments, "Excellent!")); setTimeout(() => setFeedback(""), 1600); }
    else playWrong();
  };

  const canFinish = allFound && (!oq?.enabled || openOk);

  return (
    <div>
      <div className="flex items-center justify-between mb-4 gap-2 flex-wrap">
        <h2 className="text-xl md:text-2xl font-bold text-center flex-1 text-foreground" dir="ltr">Highlight the dates, names and numbers in the text.</h2>
        <BackBtn onBack={onBack} />
      </div>
      <div className="bg-muted rounded-xl p-6 leading-loose text-lg no-copy" dir="ltr" onCopy={(e) => e.preventDefault()} onContextMenu={(e) => e.preventDefault()}>
        {tokens.map((tk, i) => {
          if (!tk.key) return <span key={i}>{tk.text}</span>;
          const isHi = highlighted.has(tk.key);
          return (
            <span key={i} role="button" tabIndex={tk.isTarget ? 0 : -1}
              onClick={() => handleClick(tk)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleClick(tk); } }}
              className={`cursor-pointer rounded px-0.5 transition-all ${isHi ? "bg-primary text-primary-foreground font-bold animate-pop-in" : tk.isTarget ? "hover:bg-accent" : "hover:bg-muted-foreground/10"}`}>{tk.text}</span>
          );
        })}
      </div>
      <div className="text-sm text-muted-foreground text-center mt-4">{highlighted.size} / {targets.length} סומנו</div>

      {allFound && oq?.enabled && (
        <div className="mt-6 bg-card border-2 border-primary/40 rounded-2xl p-6 shadow-soft animate-pop-in">
          <div className="font-bold text-lg mb-3 text-foreground" dir="ltr">{oq.question}</div>
          {oq.type === "open" ? (
            <div className="space-y-3">
              <input dir="ltr" value={openAnswer} onChange={(e) => setOpenAnswer(e.target.value)}
                disabled={openOk}
                onKeyDown={(e) => { if (e.key === "Enter") submitOpen(); }}
                placeholder="Type your answer in English..."
                className="w-full p-3 rounded-lg border-2 border-border bg-background outline-none focus:border-primary" />
              <div className="flex justify-end gap-2">
                {!openOk && <Button onClick={submitOpen} className="rounded-full">בדוק תשובה</Button>}
                {openOk && <span className="text-primary font-bold flex items-center gap-1"><Check className="w-4 h-4" /> תשובה נכונה!</span>}
                {openTried && !openOk && <span className="text-destructive font-medium">נסה שוב</span>}
              </div>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-2">
              {oq.options.map((o: string, i: number) => {
                const picked = openTried && i === oq.correctIndex && openOk;
                return (
                  <button key={i} onClick={() => pickMcq(i)} disabled={openOk} dir="ltr"
                    className={`text-left p-3 rounded-lg border-2 transition-all ${picked ? "border-primary bg-accent text-accent-foreground font-bold" : "border-border hover:border-primary"}`}>
                    {o}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {feedback && (
        <div className="text-center mt-4">
          <span className="inline-block bg-primary text-primary-foreground px-5 py-2 rounded-full font-bold shadow-glow animate-pop-in">{feedback}</span>
        </div>
      )}
      {canFinish && (
        <div className="flex justify-end mt-6">
          <Button onClick={() => { bigConfetti(); playWin(); onNext(); }} className="rounded-full">Next <ChevronRight className="w-4 h-4 mr-1" /></Button>
        </div>
      )}
    </div>
  );
}

function StageQuiz({ settings, title, titleHe, body, questions, onNext, onBack, a5 }: any) {
  const [compliments, setCompliments] = useState<string[]>(settings.defaultCompliments);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [feedback, setFeedback] = useState("");
  const allCorrect = questions.length > 0 && questions.every((q: any, i: number) => answers[i] === q.correctIndex);

  useEffect(() => {
    (async () => {
      const cdata = await apiGetFile(`compliments`);
      if (cdata) {
        try {
          const wb = XLSX.read(cdata instanceof Blob ? await cdata.arrayBuffer() : cdata, { type: "array" });
          const list = XLSX.utils.sheet_to_json<any>(wb.Sheets[wb.SheetNames[0]], { header: 1 }).flat().filter((x: any) => typeof x === "string" && x.trim());
          if (list.length) setCompliments(list);
        } catch {}
      }
    })();
  }, []);

  const choose = (qi: number, oi: number) => {
    if (answers[qi] === questions[qi].correctIndex) return;
    setAnswers({ ...answers, [qi]: oi });
    if (oi === questions[qi].correctIndex) {
      setFeedback(pickRandom(compliments, "Excellent!")); fireConfetti(); playCorrect();
      setTimeout(() => setFeedback(""), 1500);
    } else playWrong();
  };

  // Compliment under the main title (centered)
  const compliment = pickRandom(settings.defaultCompliments, "");

  return (
    <div>
      <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
        <div className="flex-1 text-center">
          <h2 className="text-2xl md:text-3xl font-extrabold text-gradient-primary uppercase tracking-wide" dir="ltr">{title}</h2>
          {titleHe && <div className="text-sm text-muted-foreground" dir="rtl">{titleHe}</div>}
          {compliment && <div className="mt-2 inline-block bg-accent/60 px-4 py-1 rounded-full text-sm font-bold text-accent-foreground animate-pop-in">{compliment}</div>}
        </div>
        <BackBtn onBack={onBack} />
      </div>
      <div className={a5 ? "grid lg:grid-cols-2 gap-6 max-w-6xl mx-auto" : "grid lg:grid-cols-2 gap-6"}>
        {/* Left = text (LTR), styled as A5 page when a5=true */}
        <div
          className={`bg-white rounded-xl p-6 leading-relaxed whitespace-pre-wrap text-foreground no-copy shadow-soft border border-border ${a5 ? "lg:aspect-[1/1.414] lg:max-h-[80vh] overflow-auto" : "lg:sticky lg:top-20 lg:self-start lg:max-h-[70vh] overflow-auto"}`}
          dir="ltr"
          onCopy={(e) => e.preventDefault()}
          onContextMenu={(e) => e.preventDefault()}
        >
          {body}
        </div>
        {/* Right = questions (RTL container, LTR question content) */}
        <div className="space-y-4" dir="rtl">
          {questions.map((q: any, qi: number) => (
            <div key={qi} className="bg-card border border-border rounded-xl p-5 shadow-soft hover:shadow-elegant transition-shadow">
              <div className="font-bold mb-3 text-foreground" dir="ltr">{qi + 1}. {q.question}</div>
              <div className="grid gap-2">
                {q.options.map((o: string, oi: number) => {
                  const picked = answers[qi] === oi;
                  const correct = picked && oi === q.correctIndex;
                  const wrong = picked && oi !== q.correctIndex;
                  return (
                    <button key={oi} onClick={() => choose(qi, oi)} dir="ltr"
                      className={`text-left p-3 rounded-lg border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        correct ? "border-primary bg-accent text-accent-foreground font-bold" :
                        wrong ? "border-destructive bg-destructive/10 animate-shake" :
                        "border-border hover:border-primary hover:bg-accent/30"
                      }`}>{String.fromCharCode(97 + oi)}. {o}</button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      {feedback && (
        <div className="text-center mt-4"><span className="inline-block bg-primary text-primary-foreground px-5 py-2 rounded-full font-bold shadow-glow animate-pop-in">{feedback}</span></div>
      )}
      {allCorrect && (
        <div className="flex justify-end mt-6"><Button onClick={() => { playWin(); onNext(); }} className="rounded-full">Next <ChevronRight className="w-4 h-4 mr-1" /></Button></div>
      )}
    </div>
  );
}

// Stage 7 — pre-reading questions appear BEFORE the text. Each paragraph
// shows a roman numeral (i, ii, iii…) on its left margin, centered vertically.
function Stage7View({ settings, config, onNext, onBack }: any) {
  const [compliments, setCompliments] = useState<string[]>(settings.defaultCompliments);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [feedback, setFeedback] = useState("");
  const questions = config.stage7.questions || [];
  const paragraphs: string[] = config.stage7.paragraphs?.length
    ? config.stage7.paragraphs
    : (config.stage7.bodyText || "").split(/\n\s*\n/).filter(Boolean);
  const title = config.stage7.title || "Untitled";
  const author = config.stage7.author || "";
  const allCorrect = questions.length > 0 && questions.every((q: any, i: number) => answers[i] === q.correctIndex);
  const compliment = pickRandom(settings.defaultCompliments, "");

  const choose = (qi: number, oi: number) => {
    if (answers[qi] === questions[qi].correctIndex) return;
    setAnswers({ ...answers, [qi]: oi });
    if (oi === questions[qi].correctIndex) {
      setFeedback(pickRandom(compliments, "Excellent!")); fireConfetti(); playCorrect();
      setTimeout(() => setFeedback(""), 1500);
    } else playWrong();
  };

  const roman = (n: number) => ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"][n] || `${n + 1}`;

  return (
    <div>
      <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
        <div className="flex-1 text-center">
          <h2 className="text-2xl md:text-3xl font-extrabold text-gradient-primary uppercase tracking-wide" dir="ltr">PRE-READING QUESTIONS</h2>
          <div className="text-sm text-muted-foreground" dir="rtl">שאלות קדם קריאה — קראו את השאלות לפני הטקסט</div>
          {compliment && <div className="mt-2 inline-block bg-accent/60 px-4 py-1 rounded-full text-sm font-bold text-accent-foreground animate-pop-in">{compliment}</div>}
        </div>
        <BackBtn onBack={onBack} />
      </div>

      {/* Questions FIRST */}
      <div className="space-y-3 mb-6 max-w-4xl mx-auto" dir="rtl">
        {questions.map((q: any, qi: number) => (
          <div key={qi} className="bg-yellow-50 border-2 border-yellow-300 rounded-xl p-5 shadow-soft animate-pop-in">
            <div className="font-bold mb-3 text-yellow-900" dir="ltr">{qi + 1}. {q.question}</div>
            <div className="grid sm:grid-cols-2 gap-2">
              {q.options.map((o: string, oi: number) => {
                const picked = answers[qi] === oi;
                const correct = picked && oi === q.correctIndex;
                const wrong = picked && oi !== q.correctIndex;
                return (
                  <button key={oi} onClick={() => choose(qi, oi)} dir="ltr"
                    className={`text-left p-3 rounded-lg border-2 transition-all ${
                      correct ? "border-primary bg-accent text-accent-foreground font-bold" :
                      wrong ? "border-destructive bg-destructive/10 animate-shake" :
                      "border-border bg-white hover:border-primary"
                    }`}>{String.fromCharCode(97 + oi)}. {o}</button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Then the text with roman numerals on the left margin */}
      <div className="bg-white rounded-2xl border border-border shadow-soft p-6 md:p-8 max-w-4xl mx-auto no-copy" dir="ltr"
           onCopy={(e) => e.preventDefault()} onContextMenu={(e) => e.preventDefault()}>
        <h3 className="text-2xl font-extrabold text-center mb-1 text-foreground">{title}</h3>
        {author && <p className="text-center text-muted-foreground mb-6">by {author}</p>}
        <div className="space-y-5">
          {paragraphs.map((p: string, i: number) => (
            <div key={i} className="relative pl-14">
              <span className="absolute left-0 top-1/2 -translate-y-1/2 text-3xl font-extrabold text-primary/70 italic select-none">{roman(i)}</span>
              <p className="leading-relaxed text-foreground">{p}</p>
            </div>
          ))}
        </div>
      </div>

      {feedback && (
        <div className="text-center mt-4"><span className="inline-block bg-primary text-primary-foreground px-5 py-2 rounded-full font-bold shadow-glow animate-pop-in">{feedback}</span></div>
      )}
      {allCorrect && (
        <div className="flex justify-end mt-6"><Button onClick={() => { playWin(); onNext(); }} className="rounded-full">Next <ChevronRight className="w-4 h-4 mr-1" /></Button></div>
      )}
    </div>
  );
}

function Stage8({ onNext, onBack }: any) {
  const tips = [
    { he: "קראו את הכותרת וחשבו על מה הטקסט", en: "Read the title and think about what the text is about." },
    { he: "הדגישו שמות, תאריכים, מקומות ומספרים — זה יעזור בהמשך.", en: "Highlight names, dates, places and numbers — it helps later." },
    { he: "קריאת הבית הראשון והאחרון עוזרת להבין את רעיון הטקסט.", en: "Read the first and last stanzas to understand the main idea." },
    { he: "קראו את השאלות לפני קריאת הטקסט.", en: "Read the questions before reading the text." },
  ];
  return (
    <div>
      <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
        <div className="flex-1" />
        <BackBtn onBack={onBack} />
      </div>
      {/* Full-width, mature Summary of Tips banner */}
      <div className="w-full text-center mb-10 animate-pop-in">
        <div
          className="w-full rounded-3xl px-8 py-10 md:py-14 shadow-elegant border border-border"
          style={{
            background:
              "linear-gradient(135deg, hsl(210 29% 24%) 0%, hsl(202 45% 38%) 55%, hsl(19 67% 55%) 100%)",
          }}
        >
          <h2
            dir="ltr"
            className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight uppercase text-white"
            style={{ letterSpacing: "0.04em", textShadow: "0 2px 18px rgba(0,0,0,.25)" }}
          >
            <span>SUMMARY OF TIPS</span>
            <span className="ml-2">.</span>
          </h2>
          <div className="mt-3 text-base md:text-lg text-white/80" dir="rtl">תקציר הטיפים</div>
        </div>
      </div>
      <ol className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full">
        {tips.map((t, i) => (
          <li key={i} className="bg-card border border-border rounded-2xl p-6 flex gap-4 items-start animate-slide-up shadow-soft hover:shadow-elegant transition-shadow duration-500" style={{ animationDelay: `${i * 140}ms` }}>
            <div className="w-12 h-12 rounded-full bg-gradient-primary text-primary-foreground font-extrabold text-lg flex items-center justify-center shrink-0 shadow-soft">{i + 1}</div>
            <div className="flex-1">
              <div className="font-semibold mb-1 text-foreground text-lg" dir="ltr">{t.en}</div>
              <div className="text-sm text-muted-foreground" dir="rtl">{t.he}</div>
            </div>
          </li>
        ))}
      </ol>
      <div className="flex justify-end mt-8"><Button onClick={onNext} className="rounded-full">Next <ChevronRight className="w-4 h-4 mr-1" /></Button></div>
    </div>
  );
}
