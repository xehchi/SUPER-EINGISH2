import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Header from "@/components/Header";
import { loadSettings, loadProgress, markStage, ModuleId, ModuleProgress } from "@/lib/settings";
import { getFile } from "@/lib/storage";
import { fireConfetti, bigConfetti, pickRandom } from "@/lib/feedback";
import { Award, Check, ChevronRight, RefreshCw, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { generateCertificate } from "@/lib/certificate";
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

  const complete = (st: keyof ModuleProgress, next: Stage) => {
    markStage(moduleId, st);
    refresh();
    setStage(next);
  };

  const downloadCert = async () => {
    await generateCertificate(moduleId, progress, settings);
  };

  return (
    <div className="min-h-screen bg-gradient-soft">
      <Header />
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center text-white font-extrabold text-xl shadow-soft">
              {moduleId}
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Module {moduleId}</div>
              <div className="font-bold">שלב {stage} מתוך 8</div>
            </div>
          </div>
          <Button onClick={downloadCert} variant="outline" className="gap-2">
            <Award className="w-4 h-4" /> הוצא תעודה
          </Button>
        </div>

        <div className="bg-card rounded-2xl border border-border shadow-soft p-6 md:p-10 min-h-[60vh] animate-pop-in" key={stage}>
          {stage === 1 && <Stage1 config={config} onNext={() => complete("stage1", 2)} />}
          {stage === 2 && <Stage2 config={config} moduleId={moduleId} onNext={() => complete("stage2", 3)} />}
          {stage === 3 && <Stage3 config={config} progress={progress} onSelect={setStage} onCert={downloadCert} />}
          {stage === 4 && <Stage4 settings={settings} config={config} onNext={() => complete("stage4", 3)} />}
          {stage === 5 && <Stage5 settings={settings} config={config} onNext={() => complete("stage5", 3)} />}
          {stage === 6 && <Stage6 settings={settings} config={config} onNext={() => complete("stage6", 3)} title="קראו את הבית הראשון והאחרון, נסו להבין את רעיון הטקסט:" body={config.stage6.bodyText} questions={config.stage6.questions} />}
          {stage === 7 && <Stage6 settings={settings} config={config} onNext={() => complete("stage7", 3)} title="לפני קריאת הטקסט, קרא את השאלות. ניתן לקרוא את השאלות המתייחסות לבית ספציפי ולאחר מכן לקרוא את הבית הזה ולענות על השאלה." body={config.stage7.bodyText} questions={config.stage7.questions} />}
          {stage === 8 && <Stage8 onNext={() => complete("stage8", 3)} />}
        </div>
      </div>
    </div>
  );
}

function Stage1({ config, onNext }: any) {
  return (
    <div className="text-center flex flex-col items-center justify-center py-12">
      <h2 className="text-3xl md:text-4xl font-extrabold mb-8 animate-float">{config.openingText}</h2>
      <Button onClick={onNext} size="lg" className="text-lg px-10 py-6 rounded-full shadow-elegant animate-pulse-glow">
        {config.openingButtonText}
      </Button>
    </div>
  );
}

function Stage2({ config, moduleId, onNext }: any) {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  useEffect(() => {
    let url: string | null = null;
    (async () => {
      const data = await getFile(`module_${moduleId}_pdf`);
      if (data) {
        const blob = data instanceof Blob ? data : new Blob([data], { type: "application/pdf" });
        url = URL.createObjectURL(blob);
        setPdfUrl(url);
      }
    })();
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [moduleId]);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">שלב הדגמה — בגרות לדוגמה</h2>
      <div className="bg-muted rounded-xl overflow-hidden border border-border" style={{ height: "65vh" }}>
        {pdfUrl ? (
          <iframe src={pdfUrl} className="w-full h-full" title="exam" />
        ) : (
          <div className="h-full flex items-center justify-center text-muted-foreground p-8 text-center">
            לא הועלה קובץ בגרות עדיין. הוסף קובץ PDF דרך ממשק הניהול /admin
          </div>
        )}
      </div>
      <div className="flex justify-end mt-6">
        <Button onClick={onNext} size="lg" className="rounded-full">הבא <ChevronRight className="w-4 h-4 mr-1" /></Button>
      </div>
    </div>
  );
}

function Stage3({ config, progress, onSelect, onCert }: any) {
  const items: { stage: Stage; key: keyof ModuleProgress; label: string; trans: string }[] = [
    { stage: 4, key: "stage4", label: config.stage4.buttonLabel, trans: config.stage4.translation },
    { stage: 5, key: "stage5", label: config.stage5.buttonLabel, trans: config.stage5.translation },
    { stage: 6, key: "stage6", label: config.stage6.buttonLabel, trans: config.stage6.translation },
    { stage: 7, key: "stage7", label: config.stage7.buttonLabel, trans: config.stage7.translation },
    { stage: 8, key: "stage8", label: "summary tips", trans: "סיכום הטיפים" },
  ];
  const allDone = items.every((i) => progress[i.key]);
  return (
    <div>
      <h2 className="text-2xl md:text-3xl font-extrabold text-center mb-8">{config.indexTitle}</h2>
      <div className="grid md:grid-cols-2 gap-4">
        {items.map((it, i) => {
          const done = progress[it.key];
          return (
            <button
              key={it.stage}
              onClick={() => onSelect(it.stage)}
              title={it.trans}
              className="group relative text-left p-5 rounded-xl border-2 border-border bg-card hover:border-primary hover:shadow-soft transition-all animate-pop-in"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-lg">{it.label}</div>
                  <div className="text-xs text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">{it.trans}</div>
                </div>
                {done ? (
                  <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-soft">
                    <Check className="w-5 h-5" />
                  </div>
                ) : (
                  <div className="w-9 h-9 rounded-full border-2 border-border" />
                )}
              </div>
            </button>
          );
        })}
      </div>
      {allDone && (
        <div className="text-center mt-8 animate-pop-in">
          <Button onClick={onCert} size="lg" className="rounded-full gap-2 shadow-elegant">
            <Award className="w-5 h-5" /> סיימת! הוצא תעודה
          </Button>
        </div>
      )}
    </div>
  );
}

// Stage 4: title and ideas (sentence + idea fields)
function Stage4({ settings, config, onNext }: any) {
  const [sentences, setSentences] = useState<string[]>(settings.defaultSentences);
  const [compliments, setCompliments] = useState<string[]>(settings.defaultCompliments);
  const [current, setCurrent] = useState(() => pickRandom(settings.defaultSentences, ""));
  const [ideas, setIdeas] = useState<string[]>(["", "", "", ""]);
  const [feedback, setFeedback] = useState<string>("");

  useEffect(() => {
    (async () => {
      const data = await getFile(`module_${config.id}_sentences`);
      if (data) {
        try {
          const wb = XLSX.read(data instanceof Blob ? await data.arrayBuffer() : data, { type: "array" });
          const sheet = wb.Sheets[wb.SheetNames[0]];
          const rows = XLSX.utils.sheet_to_json<any>(sheet, { header: 1 });
          const list = rows.flat().filter((x) => typeof x === "string" && x.trim());
          if (list.length) {
            setSentences(list);
            setCurrent(pickRandom(list, ""));
          }
        } catch {}
      }
      const cdata = await getFile(`compliments`);
      if (cdata) {
        try {
          const wb = XLSX.read(cdata instanceof Blob ? await cdata.arrayBuffer() : cdata, { type: "array" });
          const sheet = wb.Sheets[wb.SheetNames[0]];
          const rows = XLSX.utils.sheet_to_json<any>(sheet, { header: 1 });
          const list = rows.flat().filter((x) => typeof x === "string" && x.trim());
          if (list.length) setCompliments(list);
        } catch {}
      }
    })();
  }, [config.id]);

  const handleChange = (idx: number, val: string) => {
    const wasEmpty = !ideas[idx];
    const next = [...ideas];
    next[idx] = val;
    setIdeas(next);
    if (wasEmpty && val.trim()) {
      const c = pickRandom(compliments, "מצוין!");
      setFeedback(c);
      fireConfetti();
      setTimeout(() => setFeedback(""), 1800);
    }
  };

  const another = () => {
    setIdeas(["", "", "", ""]);
    setCurrent(pickRandom(sentences, ""));
  };

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-6 text-center">קראו את הכותרת הבאה וכתבו רעיונות למה עוסק הטקסט</h2>
      <div className="relative max-w-3xl mx-auto">
        <div className="grid grid-cols-3 gap-4 items-center">
          <textarea value={ideas[0]} onChange={(e) => handleChange(0, e.target.value)} placeholder="רעיון..." className="p-3 rounded-xl border-2 border-border bg-background min-h-[80px] focus:border-primary outline-none transition-colors" />
          <div className="text-center p-6 rounded-2xl bg-gradient-primary text-primary-foreground shadow-elegant font-bold text-lg md:text-xl min-h-[120px] flex items-center justify-center">
            {current}
          </div>
          <textarea value={ideas[1]} onChange={(e) => handleChange(1, e.target.value)} placeholder="רעיון..." className="p-3 rounded-xl border-2 border-border bg-background min-h-[80px] focus:border-primary outline-none transition-colors" />
          <textarea value={ideas[2]} onChange={(e) => handleChange(2, e.target.value)} placeholder="רעיון..." className="p-3 rounded-xl border-2 border-border bg-background min-h-[80px] focus:border-primary outline-none transition-colors col-start-1" />
          <div />
          <textarea value={ideas[3]} onChange={(e) => handleChange(3, e.target.value)} placeholder="רעיון..." className="p-3 rounded-xl border-2 border-border bg-background min-h-[80px] focus:border-primary outline-none transition-colors" />
        </div>
        {feedback && (
          <div className="absolute inset-x-0 -top-4 flex justify-center pointer-events-none">
            <div className="bg-primary text-primary-foreground px-5 py-2 rounded-full font-bold shadow-glow animate-pop-in">{feedback}</div>
          </div>
        )}
      </div>
      <div className="flex justify-between mt-8 gap-3 flex-wrap">
        <Button onClick={another} variant="outline" className="gap-2 rounded-full"><RefreshCw className="w-4 h-4" />דוגמה נוספת</Button>
        <Button onClick={onNext} className="rounded-full">הבא <ChevronRight className="w-4 h-4 mr-1" /></Button>
      </div>
    </div>
  );
}

// Stage 5: highlight words
function Stage5({ settings, config, onNext }: any) {
  const [compliments, setCompliments] = useState<string[]>(settings.defaultCompliments);
  const [highlighted, setHighlighted] = useState<Set<string>>(new Set());
  const [feedback, setFeedback] = useState("");
  const targets = config.stage5.wordsToHighlight.map((w: string) => w.toLowerCase());
  const allFound = targets.every((t: string) => highlighted.has(t));

  useEffect(() => {
    (async () => {
      const cdata = await getFile(`compliments`);
      if (cdata) {
        try {
          const wb = XLSX.read(cdata instanceof Blob ? await cdata.arrayBuffer() : cdata, { type: "array" });
          const sheet = wb.Sheets[wb.SheetNames[0]];
          const list = XLSX.utils.sheet_to_json<any>(sheet, { header: 1 }).flat().filter((x: any) => typeof x === "string" && x.trim());
          if (list.length) setCompliments(list);
        } catch {}
      }
    })();
  }, []);

  const tokens = useMemo(() => config.stage5.bodyText.split(/(\s+|[.,;:!?])/), [config.stage5.bodyText]);

  const handleClick = (raw: string) => {
    const w = raw.toLowerCase().replace(/[^\w]/g, "");
    if (!w) return;
    if (targets.includes(w) && !highlighted.has(w)) {
      const next = new Set(highlighted);
      next.add(w);
      setHighlighted(next);
      const c = pickRandom(compliments, "מצוין!");
      setFeedback(c);
      fireConfetti();
      setTimeout(() => setFeedback(""), 1500);
    }
  };

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-6 text-center" dir="rtl">סימון המספרים, התאריכים והשמות בטקסט (שימו לב ששמות, ימים, חודשים ומקומות מתחילים באותיות גדולות)</h2>
      <div className="bg-muted rounded-xl p-6 leading-loose text-lg" dir="ltr">
        {tokens.map((t: string, i: number) => {
          const w = t.toLowerCase().replace(/[^\w]/g, "");
          const isTarget = targets.includes(w);
          const isHi = highlighted.has(w);
          if (!w) return <span key={i}>{t}</span>;
          return (
            <span
              key={i}
              onClick={() => handleClick(t)}
              className={`cursor-pointer rounded px-0.5 transition-all ${
                isHi ? "bg-primary text-primary-foreground font-bold animate-pop-in" : isTarget ? "hover:bg-accent" : "hover:bg-muted-foreground/10"
              }`}
            >
              {t}
            </span>
          );
        })}
      </div>
      {feedback && (
        <div className="text-center mt-4">
          <span className="inline-block bg-primary text-primary-foreground px-5 py-2 rounded-full font-bold shadow-glow animate-pop-in">{feedback}</span>
        </div>
      )}
      <div className="text-sm text-muted-foreground text-center mt-4">{highlighted.size} / {targets.length} סומנו</div>
      {allFound && (
        <div className="flex justify-end mt-6">
          <Button onClick={() => { bigConfetti(); onNext(); }} className="rounded-full">הבא <ChevronRight className="w-4 h-4 mr-1" /></Button>
        </div>
      )}
    </div>
  );
}

// Stage 6 & 7: text + multiple-choice questions
function Stage6({ settings, title, body, questions, onNext }: any) {
  const [compliments, setCompliments] = useState<string[]>(settings.defaultCompliments);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [feedback, setFeedback] = useState("");
  const allCorrect = questions.length > 0 && questions.every((q: any, i: number) => answers[i] === q.correctIndex);

  useEffect(() => {
    (async () => {
      const cdata = await getFile(`compliments`);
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
      const c = pickRandom(compliments, "מצוין!");
      setFeedback(c);
      fireConfetti();
      setTimeout(() => setFeedback(""), 1500);
    }
  };

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-6 text-center">{title}</h2>
      <div className="bg-muted rounded-xl p-6 leading-relaxed whitespace-pre-wrap mb-6" dir="ltr">{body}</div>
      <div className="space-y-6">
        {questions.map((q: any, qi: number) => (
          <div key={qi} className="bg-card border border-border rounded-xl p-5">
            <div className="font-bold mb-3" dir="ltr">{qi + 1}. {q.question}</div>
            <div className="grid sm:grid-cols-2 gap-2">
              {q.options.map((o: string, oi: number) => {
                const picked = answers[qi] === oi;
                const correct = picked && oi === q.correctIndex;
                const wrong = picked && oi !== q.correctIndex;
                return (
                  <button
                    key={oi}
                    onClick={() => choose(qi, oi)}
                    dir="ltr"
                    className={`text-left p-3 rounded-lg border-2 transition-all ${
                      correct ? "border-primary bg-accent text-accent-foreground font-bold" :
                      wrong ? "border-destructive bg-destructive/10" :
                      "border-border hover:border-primary"
                    }`}
                  >
                    {o}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      {feedback && (
        <div className="text-center mt-4">
          <span className="inline-block bg-primary text-primary-foreground px-5 py-2 rounded-full font-bold shadow-glow animate-pop-in">{feedback}</span>
        </div>
      )}
      {allCorrect && (
        <div className="flex justify-end mt-6">
          <Button onClick={onNext} className="rounded-full">הבא <ChevronRight className="w-4 h-4 mr-1" /></Button>
        </div>
      )}
    </div>
  );
}

function Stage8({ onNext }: any) {
  const tips = [
    { he: "א) קראו את הכותרת וחשבו על מה הטקסט", en: "a) Read the title and think about what the text is about" },
    { he: "ב) הדגשת שמות, תאריכים, מקומות ומספרים עוזרת לנו מאוחר יותר במענה על שאלות", en: "b) Highlighting names, dates, places and numbers helps us answer questions later" },
    { he: "ג) קריאת הבית הראשון והאחרון עוזרת לנו להבין את הרעיון של הטקסט", en: "c) Reading the first and last stanzas helps us understand the idea of the text" },
    { he: "ד) קראו את השאלות לפני קריאת הטקסט", en: "d) Read the questions before reading the text" },
  ];
  return (
    <div>
      <h2 className="text-2xl font-extrabold text-center mb-8">תקציר הטיפים / Summary of Tips</h2>
      <ol className="space-y-4 max-w-3xl mx-auto">
        {tips.map((t, i) => (
          <li key={i} className="bg-accent/50 border border-border rounded-xl p-5 flex gap-4 items-start animate-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
            <div className="w-10 h-10 rounded-full bg-gradient-primary text-white font-bold flex items-center justify-center shrink-0">{i + 1}</div>
            <div className="flex-1">
              <div className="font-bold mb-1">{t.he}</div>
              <div className="text-sm text-muted-foreground" dir="ltr">{t.en}</div>
            </div>
          </li>
        ))}
      </ol>
      <div className="flex justify-end mt-8">
        <Button onClick={onNext} className="rounded-full">הבא <ChevronRight className="w-4 h-4 mr-1" /></Button>
      </div>
    </div>
  );
}
