import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { loadSettings, saveSettings, AppSettings, ModuleId, OpenQuestion, ModuleGames, PuzzleParagraph } from "@/lib/settings";
import { apiPutFile, apiGetFile, apiDeleteFile, apiResetPassword } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Lock, LogOut, Trash2, Plus, Save, Upload, FileCheck, RefreshCw, KeyRound } from "lucide-react";

export default function Admin() {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem("admin_authed") === "1");
  const [pw, setPw] = useState("");
  const [s, setS] = useState<AppSettings>(loadSettings());

  const update = (patch: Partial<AppSettings>) => { const next = { ...s, ...patch }; setS(next); saveSettings(next); };
  const updateModule = (id: ModuleId, patch: any) => {
    const next = { ...s, modules: { ...s.modules, [id]: { ...s.modules[id], ...patch } } };
    setS(next); saveSettings(next);
  };

  const resetPw = async () => {
    if (!confirm("לאפס את סיסמת המנהל ל-1234?")) return;
    const ok = await apiResetPassword();
    if (ok) {
      // refresh local cache after reset
      const fresh = { ...s, adminPassword: "1234" }; setS(fresh); saveSettings(fresh);
      toast.success("הסיסמה אופסה ל-1234");
    } else toast.error("האיפוס נכשל");
  };

  if (!authed) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-soft">
        <Header />
        <div className="container max-w-md mx-auto py-20 px-4 flex-1">
          <div className="bg-card border border-border rounded-2xl p-8 shadow-elegant">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center text-white"><Lock className="w-6 h-6" /></div>
              <h1 className="text-2xl font-extrabold">כניסת מנהל</h1>
            </div>
            <Label>סיסמה</Label>
            <Input type="password" value={pw} onChange={(e) => setPw(e.target.value)} className="my-3" onKeyDown={(e) => e.key === "Enter" && submit()} />
            <Button className="w-full" onClick={submit}>כניסה</Button>
            <Button variant="outline" className="w-full mt-2 gap-2" onClick={resetPw}>
              <KeyRound className="w-4 h-4" /> אפס סיסמה ל-1234
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
    function submit() {
      if (pw === s.adminPassword) { sessionStorage.setItem("admin_authed", "1"); setAuthed(true); }
      else toast.error("סיסמה שגויה");
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-soft">
      <Header />
      <div className="container mx-auto px-4 py-6 flex-1">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <h1 className="text-3xl font-extrabold">ממשק ניהול</h1>
          <Button variant="outline" onClick={() => { sessionStorage.removeItem("admin_authed"); setAuthed(false); }} className="gap-2">
            <LogOut className="w-4 h-4" /> יציאה
          </Button>
        </div>

        <Tabs defaultValue="general">
          <TabsList className="flex flex-wrap h-auto">
            <TabsTrigger value="general">כללי</TabsTrigger>
            <TabsTrigger value="theme">עיצוב</TabsTrigger>
            <TabsTrigger value="about">אודות</TabsTrigger>
            <TabsTrigger value="recommends">המלצות</TabsTrigger>
            <TabsTrigger value="files">קבצים גלובליים</TabsTrigger>
            <TabsTrigger value="A">Module A</TabsTrigger>
            <TabsTrigger value="C">Module C</TabsTrigger>
            <TabsTrigger value="E">Module E</TabsTrigger>
            <TabsTrigger value="G">Module G</TabsTrigger>
          </TabsList>

          <TabsContent value="theme">
            <Section title="ערכת עיצוב (משתנה מיידית בכל הדפדפנים)">
              <div className="grid sm:grid-cols-2 gap-3">
                <div><Label>צבע ראשי (HSL: hue sat% light%)</Label><Input value={s.theme.primaryHsl} onChange={(e) => { const t = { ...s.theme, primaryHsl: e.target.value }; update({ theme: t }); }} placeholder="142 70% 38%" /></div>
                <div><Label>צבע זוהר</Label><Input value={s.theme.primaryGlowHsl} onChange={(e) => update({ theme: { ...s.theme, primaryGlowHsl: e.target.value } })} placeholder="95 75% 60%" /></div>
                <div><Label>גוון Accent</Label><Input value={s.theme.accentHsl} onChange={(e) => update({ theme: { ...s.theme, accentHsl: e.target.value } })} placeholder="95 60% 92%" /></div>
                <div><Label>רקע</Label><Input value={s.theme.backgroundHsl} onChange={(e) => update({ theme: { ...s.theme, backgroundHsl: e.target.value } })} placeholder="0 0% 100%" /></div>
                <div><Label>טקסט ראשי</Label><Input value={s.theme.foregroundHsl} onChange={(e) => update({ theme: { ...s.theme, foregroundHsl: e.target.value } })} placeholder="0 0% 8%" /></div>
                <div><Label>פונט (CSS font-family)</Label><Input value={s.theme.fontFamily} onChange={(e) => update({ theme: { ...s.theme, fontFamily: e.target.value } })} /></div>
              </div>
              <div className="flex flex-wrap gap-6 items-center mt-4">
                <label className="flex items-center gap-2"><Switch checked={s.theme.cloudsEnabled} onCheckedChange={(v) => update({ theme: { ...s.theme, cloudsEnabled: v } })} />רקע שמיים ועננים בדף הבית</label>
                <label className="flex items-center gap-2"><Switch checked={s.theme.particlesEnabled} onCheckedChange={(v) => update({ theme: { ...s.theme, particlesEnabled: v } })} />חלקיקי ניצוץ</label>
                <div>
                  <Label>גוון השמיים</Label>
                  <select className="border rounded-md p-2 bg-background" value={s.theme.skyVariant} onChange={(e) => update({ theme: { ...s.theme, skyVariant: e.target.value as any } })}>
                    <option value="sunset">שקיעה (ברירת מחדל)</option>
                    <option value="day">יום בהיר</option>
                    <option value="soft">פסטל רך</option>
                  </select>
                </div>
              </div>
              <div className="mt-4 grid sm:grid-cols-2 gap-3">
                <div><Label>כותרת ראשית בדף הבית</Label><Input value={s.homeTitle} onChange={(e) => update({ homeTitle: e.target.value })} /></div>
                <div><Label>כותרת משנה בדף הבית</Label><Input value={s.homeSubtitle} onChange={(e) => update({ homeSubtitle: e.target.value })} /></div>
              </div>
              <div className="text-xs text-muted-foreground mt-3">השינויים מוחלים מיידית ושומרים לדיסק (תוכל לראות בדפדפנים אחרים אחרי רענון/חזרה לטאב).</div>
            </Section>
          </TabsContent>

          <TabsContent value="general">
            <Section title="הגדרות אבטחה">
              <Label>סיסמת מנהל</Label>
              <div className="flex gap-2 my-2">
                <Input value={s.adminPassword} onChange={(e) => update({ adminPassword: e.target.value })} />
                <Button onClick={resetPw} variant="outline" className="gap-2 shrink-0"><KeyRound className="w-4 h-4" />אפס ל-1234</Button>
              </div>
              <div className="flex items-center gap-3 my-4">
                <Switch checked={s.requireEmailLogin} onCheckedChange={(v) => update({ requireEmailLogin: v })} />
                <span>דרוש כניסה באמצעות מייל מאושר</span>
              </div>
              <Label>מיילים מאושרים (מופרדים בפסיק)</Label>
              <Textarea value={s.authorizedEmails.join(", ")} onChange={(e) => update({ authorizedEmails: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) })} className="my-2" />
            </Section>
            <Section title="מודולים פעילים">
              {(["A", "C", "E", "G"] as ModuleId[]).map((id) => (
                <div key={id} className="flex items-center gap-3 py-2">
                  <Switch checked={s.modules[id].enabled} onCheckedChange={(v) => updateModule(id, { enabled: v })} />
                  <span>Module {id}</span>
                </div>
              ))}
            </Section>
            <Section title="צלילים">
              <div className="flex items-center gap-3 py-2">
                <Switch checked={s.soundsEnabled} onCheckedChange={(v) => update({ soundsEnabled: v })} />
                <span>הפעל אפקטים קוליים בתרגילים</span>
              </div>
            </Section>
          </TabsContent>

          <TabsContent value="about">
            <Section title="עמוד About (תומך Markdown)">
              <Textarea value={s.aboutContent} onChange={(e) => update({ aboutContent: e.target.value })} rows={14} className="font-mono text-sm" />
            </Section>
          </TabsContent>

          <TabsContent value="recommends">
            <Section title="המלצות">
              {s.recommendations.map((r, i) => (
                <div key={r.id} className="border border-border rounded-xl p-4 mb-3 space-y-2">
                  <Input placeholder="שם" value={r.name} onChange={(e) => { const list = [...s.recommendations]; list[i] = { ...r, name: e.target.value }; update({ recommendations: list }); }} />
                  <Input placeholder="תפקיד" value={r.role} onChange={(e) => { const list = [...s.recommendations]; list[i] = { ...r, role: e.target.value }; update({ recommendations: list }); }} />
                  <Textarea placeholder="תוכן ההמלצה" value={r.text} onChange={(e) => { const list = [...s.recommendations]; list[i] = { ...r, text: e.target.value }; update({ recommendations: list }); }} />
                  <Button variant="destructive" size="sm" className="gap-2" onClick={() => update({ recommendations: s.recommendations.filter((x) => x.id !== r.id) })}><Trash2 className="w-4 h-4" /> מחק</Button>
                </div>
              ))}
              <Button onClick={() => update({ recommendations: [...s.recommendations, { id: Date.now().toString(), name: "", role: "", text: "" }] })} className="gap-2"><Plus className="w-4 h-4" /> הוסף המלצה</Button>
            </Section>
          </TabsContent>

          <TabsContent value="files">
            <Section title="קובץ מחמאות גלובלי (Excel)">
              <FileUploader fileKey="compliments" accept=".xlsx,.xls" label="קובץ מחמאות" />
            </Section>
          </TabsContent>

          {(["A", "C", "E", "G"] as ModuleId[]).map((id) => (
            <TabsContent value={id} key={id}>
              <ModuleEditor id={id} mod={s.modules[id]} onChange={(p) => updateModule(id, p)} />
            </TabsContent>
          ))}
        </Tabs>

        <div className="text-center text-xs text-muted-foreground mt-8 flex items-center justify-center gap-2">
          <Save className="w-3 h-3" /> השינויים נשמרים אוטומטית לדיסק (server/data)
        </div>
      </div>
      <Footer />
    </div>
  );
}

function Section({ title, children }: any) {
  return (
    <div className="bg-card border border-border rounded-2xl p-6 shadow-soft mt-4">
      <h2 className="font-bold text-lg mb-4">{title}</h2>
      {children}
    </div>
  );
}

function ModuleEditor({ id, mod, onChange }: any) {
  return (
    <>
      <Section title={`Module ${id} – שלב פתיחה`}>
        <Label>טקסט פתיחה</Label>
        <Input value={mod.openingText} onChange={(e) => onChange({ openingText: e.target.value })} className="my-2" />
        <Label>טקסט כפתור אישור</Label>
        <Input value={mod.openingButtonText} onChange={(e) => onChange({ openingButtonText: e.target.value })} className="my-2" />
      </Section>

      <Section title={`Module ${id} – קובץ בגרות (PDF)`}>
        <FileUploader fileKey={`module_${id}_pdf`} accept=".pdf" label="קובץ PDF" />
      </Section>

      <Section title={`Module ${id} – תמונת פאזל בונוס (חלקים נחשפים)`}>
        <div className="text-xs text-muted-foreground mb-2">אם לא תועלה תמונה — תוצג ברירת המחדל (שמיים וים).</div>
        <FileUploader fileKey={`module_${id}_puzzle_image`} accept="image/*" label="תמונה (jpg/png)" />
      </Section>

      <Section title={`Module ${id} – שלב 3 (אינדקס)`}>
        <Label>כותרת אינדקס</Label>
        <Input value={mod.indexTitle} onChange={(e) => onChange({ indexTitle: e.target.value })} className="my-2" />
        {(["stage4", "stage5", "stage6", "stage7"] as const).map((k) => (
          <div key={k} className="grid sm:grid-cols-2 gap-2 my-2">
            <div><Label>{k} - תווית</Label><Input value={mod[k].buttonLabel} onChange={(e) => onChange({ [k]: { ...mod[k], buttonLabel: e.target.value } })} /></div>
            <div><Label>{k} - תרגום</Label><Input value={mod[k].translation} onChange={(e) => onChange({ [k]: { ...mod[k], translation: e.target.value } })} /></div>
          </div>
        ))}
      </Section>

      <Section title={`Module ${id} – שלב 4 (משפטים)`}>
        <FileUploader fileKey={`module_${id}_sentences`} accept=".xlsx,.xls" label="קובץ Excel של משפטים" />
      </Section>

      <Section title={`Module ${id} – שלב 5 (תאריכים, שמות, מספרים)`}>
        <Label>טקסט באנגלית</Label>
        <Textarea rows={4} value={mod.stage5.bodyText} onChange={(e) => onChange({ stage5: { ...mod.stage5, bodyText: e.target.value } })} />
        <Label className="mt-3 block">מילים להדגשה (מופרדות בפסיק)</Label>
        <Input value={mod.stage5.wordsToHighlight.join(", ")} onChange={(e) => onChange({ stage5: { ...mod.stage5, wordsToHighlight: e.target.value.split(",").map((x: string) => x.trim()).filter(Boolean) } })} />

        <div className="border-t border-border mt-5 pt-4">
          <h3 className="font-bold mb-2">שאלה פתוחה לסיום השלב</h3>
          <OpenQuestionEditor q={mod.stage5.openQuestion} onChange={(oq: OpenQuestion) => onChange({ stage5: { ...mod.stage5, openQuestion: oq } })} />
        </div>
      </Section>

      {(["stage6", "stage7"] as const).map((k) => (
        <Section key={k} title={`Module ${id} – ${k}`}>
          <Label>טקסט לקריאה</Label>
          <Textarea rows={6} value={mod[k].bodyText} onChange={(e) => onChange({ [k]: { ...mod[k], bodyText: e.target.value } })} />
          <div className="mt-4 space-y-3">
            {mod[k].questions.map((q: any, qi: number) => (
              <div key={qi} className="border border-border rounded-xl p-3 space-y-2">
                <Input placeholder="שאלה" value={q.question} onChange={(e) => { const qs = [...mod[k].questions]; qs[qi] = { ...q, question: e.target.value }; onChange({ [k]: { ...mod[k], questions: qs } }); }} />
                {q.options.map((o: string, oi: number) => (
                  <div key={oi} className="flex items-center gap-2">
                    <input type="radio" checked={q.correctIndex === oi} onChange={() => { const qs = [...mod[k].questions]; qs[qi] = { ...q, correctIndex: oi }; onChange({ [k]: { ...mod[k], questions: qs } }); }} />
                    <Input value={o} onChange={(e) => { const qs = [...mod[k].questions]; const opts = [...q.options]; opts[oi] = e.target.value; qs[qi] = { ...q, options: opts }; onChange({ [k]: { ...mod[k], questions: qs } }); }} />
                  </div>
                ))}
                <Button variant="destructive" size="sm" onClick={() => { const qs = mod[k].questions.filter((_: any, i: number) => i !== qi); onChange({ [k]: { ...mod[k], questions: qs } }); }}><Trash2 className="w-4 h-4" /></Button>
              </div>
            ))}
            <Button size="sm" onClick={() => { const qs = [...mod[k].questions, { question: "", options: ["", "", "", ""], correctIndex: 0 }]; onChange({ [k]: { ...mod[k], questions: qs } }); }} className="gap-2"><Plus className="w-4 h-4" /> שאלה חדשה</Button>
          </div>
        </Section>
      ))}

      <Section title={`Module ${id} – משחקי בונוס`}>
        <GamesEditor games={mod.games} onChange={(g: ModuleGames) => onChange({ games: g })} />
      </Section>
    </>
  );
}

function OpenQuestionEditor({ q, onChange }: { q: OpenQuestion; onChange: (q: OpenQuestion) => void }) {
  const setOpts = (opts: string[]) => onChange({ ...q, options: opts });
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Switch checked={q.enabled} onCheckedChange={(v) => onChange({ ...q, enabled: v })} />
        <span>הצג שאלה לסיום השלב</span>
      </div>
      <div className="flex items-center gap-3">
        <Label className="m-0">סוג:</Label>
        <button type="button" onClick={() => onChange({ ...q, type: "open" })} className={`px-3 py-1 rounded-full text-sm ${q.type === "open" ? "bg-primary text-primary-foreground" : "bg-muted"}`}>שאלה פתוחה</button>
        <button type="button" onClick={() => onChange({ ...q, type: "mcq" })} className={`px-3 py-1 rounded-full text-sm ${q.type === "mcq" ? "bg-primary text-primary-foreground" : "bg-muted"}`}>שאלה אמריקאית</button>
      </div>
      <div>
        <Label>השאלה</Label>
        <Input value={q.question} onChange={(e) => onChange({ ...q, question: e.target.value })} className="my-1" />
      </div>
      {q.type === "open" ? (
        <div>
          <Label>תשובות מקובלות (השוואה מעורפלת)</Label>
          {q.acceptableAnswers.map((a, i) => (
            <div key={i} className="flex gap-2 my-1">
              <Input value={a} onChange={(e) => { const list = [...q.acceptableAnswers]; list[i] = e.target.value; onChange({ ...q, acceptableAnswers: list }); }} placeholder="תשובה מקובלת" />
              <Button variant="ghost" size="icon" onClick={() => onChange({ ...q, acceptableAnswers: q.acceptableAnswers.filter((_, j) => j !== i) })}><Trash2 className="w-4 h-4" /></Button>
            </div>
          ))}
          <Button size="sm" className="gap-2 mt-1" onClick={() => onChange({ ...q, acceptableAnswers: [...q.acceptableAnswers, ""] })}><Plus className="w-4 h-4" /> הוסף תשובה</Button>
        </div>
      ) : (
        <div>
          <Label>אפשרויות (סמן את הנכונה)</Label>
          {q.options.map((o, i) => (
            <div key={i} className="flex items-center gap-2 my-1">
              <input type="radio" checked={q.correctIndex === i} onChange={() => onChange({ ...q, correctIndex: i })} />
              <Input value={o} onChange={(e) => { const list = [...q.options]; list[i] = e.target.value; setOpts(list); }} placeholder={`אפשרות ${i + 1}`} />
              <Button variant="ghost" size="icon" onClick={() => { const list = q.options.filter((_, j) => j !== i); setOpts(list); }}><Trash2 className="w-4 h-4" /></Button>
            </div>
          ))}
          <Button size="sm" className="gap-2 mt-1" onClick={() => setOpts([...q.options, ""])}><Plus className="w-4 h-4" /> הוסף אפשרות</Button>
        </div>
      )}
    </div>
  );
}

function GamesEditor({ games, onChange }: { games: ModuleGames; onChange: (g: ModuleGames) => void }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Switch checked={games.enabled} onCheckedChange={(v) => onChange({ ...games, enabled: v })} />
        <span>הפעל משחקי בונוס למודול זה</span>
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        <div><Label>מספר חיים</Label><Input type="number" min={1} max={20} value={games.livesStart} onChange={(e) => onChange({ ...games, livesStart: Math.max(1, +e.target.value || 3) })} /></div>
        <div><Label>משך משחק (שניות)</Label><Input type="number" min={20} max={600} value={games.durationSec} onChange={(e) => onChange({ ...games, durationSec: Math.max(20, +e.target.value || 90) })} /></div>
        <div><Label>מילים בסיבוב (בלונים)</Label><Input type="number" min={3} max={20} value={games.wordsCount} onChange={(e) => onChange({ ...games, wordsCount: Math.max(3, +e.target.value || 6) })} /></div>
      </div>

      <div>
        <h3 className="font-bold mb-2">מילות קישור (אנגלית ↔ עברית)</h3>
        {games.linkingPairs.map((p, i) => (
          <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2 my-1">
            <Input dir="ltr" placeholder="English" value={p.en} onChange={(e) => { const list = [...games.linkingPairs]; list[i] = { ...p, en: e.target.value }; onChange({ ...games, linkingPairs: list }); }} />
            <Input dir="rtl" placeholder="עברית" value={p.he} onChange={(e) => { const list = [...games.linkingPairs]; list[i] = { ...p, he: e.target.value }; onChange({ ...games, linkingPairs: list }); }} />
            <Button variant="ghost" size="icon" onClick={() => onChange({ ...games, linkingPairs: games.linkingPairs.filter((_, j) => j !== i) })}><Trash2 className="w-4 h-4" /></Button>
          </div>
        ))}
        <Button size="sm" className="gap-2 mt-1" onClick={() => onChange({ ...games, linkingPairs: [...games.linkingPairs, { en: "", he: "" }] })}><Plus className="w-4 h-4" /> הוסף זוג</Button>
      </div>

      <div>
        <h3 className="font-bold mb-2">פסקאות פאזל</h3>
        {games.puzzles.map((pz, i) => (
          <div key={pz.id} className="border border-border rounded-xl p-3 my-2 space-y-2">
            <div className="text-xs text-muted-foreground">פסקה {i + 1}</div>
            <Label>טקסט הפסקה</Label>
            <Textarea rows={3} value={pz.body} onChange={(e) => { const list = [...games.puzzles]; list[i] = { ...pz, body: e.target.value }; onChange({ ...games, puzzles: list }); }} />
            <Label>שאלה</Label>
            <Input value={pz.question} onChange={(e) => { const list = [...games.puzzles]; list[i] = { ...pz, question: e.target.value }; onChange({ ...games, puzzles: list }); }} />
            <Label>תשובות מקובלות</Label>
            {pz.acceptableAnswers.map((a, ai) => (
              <div key={ai} className="flex gap-2">
                <Input value={a} onChange={(e) => { const list = [...games.puzzles]; const ans = [...pz.acceptableAnswers]; ans[ai] = e.target.value; list[i] = { ...pz, acceptableAnswers: ans }; onChange({ ...games, puzzles: list }); }} />
                <Button variant="ghost" size="icon" onClick={() => { const list = [...games.puzzles]; list[i] = { ...pz, acceptableAnswers: pz.acceptableAnswers.filter((_, j) => j !== ai) }; onChange({ ...games, puzzles: list }); }}><Trash2 className="w-4 h-4" /></Button>
              </div>
            ))}
            <div className="flex justify-between">
              <Button size="sm" variant="outline" className="gap-1" onClick={() => { const list = [...games.puzzles]; list[i] = { ...pz, acceptableAnswers: [...pz.acceptableAnswers, ""] }; onChange({ ...games, puzzles: list }); }}><Plus className="w-3 h-3" /> תשובה</Button>
              <Button size="sm" variant="destructive" onClick={() => onChange({ ...games, puzzles: games.puzzles.filter((_, j) => j !== i) })}><Trash2 className="w-4 h-4" /></Button>
            </div>
          </div>
        ))}
        <Button size="sm" className="gap-2" onClick={() => {
          const np: PuzzleParagraph = { id: Date.now().toString(), body: "", question: "", acceptableAnswers: [""] };
          onChange({ ...games, puzzles: [...games.puzzles, np] });
        }}><Plus className="w-4 h-4" /> פסקה חדשה</Button>
      </div>
    </div>
  );
}

function FileUploader({ fileKey, accept, label }: { fileKey: string; accept: string; label: string }) {
  const [exists, setExists] = useState(false);
  useEffect(() => { apiGetFile(fileKey).then((d) => setExists(!!d)); }, [fileKey]);
  return (
    <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
      <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition">
        <Upload className="w-4 h-4" /> העלה {label}
        <input type="file" accept={accept} className="hidden" onChange={async (e) => {
          const f = e.target.files?.[0]; if (!f) return;
          const buf = await f.arrayBuffer(); await apiPutFile(fileKey, buf); setExists(true); toast.success("הקובץ הועלה");
        }} />
      </label>
      {exists && (
        <div className="flex items-center gap-2 text-sm">
          <FileCheck className="w-4 h-4 text-primary" /> קובץ קיים
          <Button variant="ghost" size="sm" onClick={async () => { await apiDeleteFile(fileKey); setExists(false); toast.success("נמחק"); }}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
