// Swipe Game — drag the correct answer onto the central question.
// Step 1: highlight the connector word in the paragraph.
// Step 2: a question appears in the center, surrounded by 3 answers — drag the right one in.
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Header from "@/components/Header";
import EnHeader from "@/components/EnHeader";
import { loadProgress, saveProgress } from "@/lib/settings";
import { playCorrect, playWrong, playWin } from "@/lib/sounds";
import { fireConfetti, bigConfetti } from "@/lib/feedback";
import { Button } from "@/components/ui/button";
import { ArrowRight, Trophy } from "lucide-react";

interface Q {
  paragraph: string;
  connector: string; // word(s) the student must click first
  question: string;
  answers: { text: string; correct: boolean }[];
}

const QUESTIONS: Q[] = [
  {
    paragraph: "Vincent Cobb, a Chicago businessman, has put up an Internet site to convince people to stop the use of plastic bags. Cobb explains the negative effects plastic bags have on the environment. \"Plastic bags are made of petroleum. In order to produce plastic bags and bring them to stores, we are using large amounts of petroleum and increasing global warming.\"",
    connector: "In order to",
    question: "A lot of petroleum jelly is used for",
    answers: [
      { text: "increasing global harming", correct: false },
      { text: "producing plastic bags", correct: true },
      { text: "having negative effects on the environment", correct: false },
    ],
  },
  {
    paragraph: "\"Before I started writing a diary,\" said David, \"I was often tense and moody. I wasn't doing well at school and my parents were angry and worried.\" To David's surprise, after three months of writing a diary, he started feeling more self-assured. As a result, his grades improved as well as his mood and his relations with his parents. Other students in the project reported similar changes.",
    connector: "As a result",
    question: "What was a result of David feeling more self-assured?",
    answers: [
      { text: "his grades improved", correct: true },
      { text: "his parents became angry", correct: false },
      { text: "he started writing a diary", correct: false },
    ],
  },
  {
    paragraph: "A large variety of food also causes us to eat too much. \"When too many kinds of food are offered at a meal, people want to taste everything,\" says Wansink. \"Therefore it is best to prepare only two or three kinds of food at a meal.\"",
    connector: "Therefore",
    question: "It's better to prepare less types of food each meal because:",
    answers: [
      { text: "seeing food makes us hungrier", correct: false },
      { text: "it is more polite", correct: false },
      { text: "a large variety of food causes us to eat too much", correct: true },
    ],
  },
  {
    paragraph: "Distance learning schools are becoming more popular and some education experts think that these are the schools of the future. Although virtual schools have some advantages, they will probably never replace regular schools.",
    connector: "Although",
    question: "Virtual schools won't replace regular schools although",
    answers: [
      { text: "they are popular", correct: false },
      { text: "they have some disadvantages", correct: false },
      { text: "they have some advantages", correct: true },
    ],
  },
];

const PRAISES = ["Excellent!", "Great job!", "Awesome!", "Very good!", "Well done!"];

function tokenize(body: string, connector: string) {
  // Match connector as a phrase (case-insensitive). Returns segments around it.
  const re = new RegExp(`(${connector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  return body.split(re);
}

export default function SwipeGame() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const moduleId = ((id?.toUpperCase() as any) || "G");
  const [qIdx, setQIdx] = useState(0);
  const [highlighted, setHighlighted] = useState(false);
  const [drop, setDrop] = useState<{ ok: boolean; text: string } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [over, setOver] = useState(false);

  const q = QUESTIONS[qIdx];
  const segments = useMemo(() => tokenize(q.paragraph, q.connector), [qIdx]);

  const next = () => {
    setHighlighted(false); setDrop(null); setFeedback(null);
    if (qIdx + 1 >= QUESTIONS.length) {
      setOver(true); bigConfetti(); playWin();
      const all = loadProgress(); if ((all as any)[moduleId]) (all as any)[moduleId].game1Done = true; saveProgress(all);
    } else setQIdx(qIdx + 1);
  };

  const handleDrop = (text: string, correct: boolean) => {
    if (correct) {
      playCorrect(); fireConfetti();
      const praise = PRAISES[Math.floor(Math.random() * PRAISES.length)];
      setDrop({ ok: true, text });
      setFeedback(praise);
      setTimeout(next, 1400);
    } else {
      playWrong();
      setFeedback("Oops, try again");
      setTimeout(() => setFeedback(null), 1100);
    }
  };

  const restart = () => { setQIdx(0); setHighlighted(false); setDrop(null); setFeedback(null); setOver(false); };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main id="main" className="container mx-auto px-4 py-8 flex-1">
        <div className="flex items-center justify-between mb-4">
          <EnHeader as="h1" className="text-3xl text-foreground flex-1">Swipe Game</EnHeader>
          <Button onClick={() => navigate(`/module/${moduleId}/games`)} variant="outline" size="sm" className="gap-1"><ArrowRight className="w-4 h-4" />Back</Button>
        </div>

        <div className="max-w-3xl mx-auto bg-card border-2 border-primary/30 rounded-2xl p-5 mb-6 shadow-soft text-center">
          <div className="text-base font-bold text-foreground mb-1" dir="ltr">
            {!highlighted
              ? "Click on the connector word in the paragraph to highlight it."
              : "Drag the correct answer into the central question area."}
          </div>
          <div className="text-sm text-muted-foreground" dir="rtl">
            {!highlighted ? "לחצי על מילת הקישור בפסקה כדי להדגיש אותה." : "גררי את התשובה הנכונה אל מרכז השאלה."}
          </div>
        </div>

        {!over ? (
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Paragraph with clickable connector */}
            <div className="bg-card border border-border rounded-2xl p-6 shadow-soft text-lg leading-loose no-copy" dir="ltr"
                 onCopy={(e) => e.preventDefault()} onContextMenu={(e) => e.preventDefault()}>
              <div className="text-xs text-muted-foreground uppercase tracking-wide mb-2">
                Paragraph {qIdx + 1} / {QUESTIONS.length}
              </div>
              {segments.map((seg, i) => {
                const isConn = seg.toLowerCase() === q.connector.toLowerCase();
                if (!isConn) return <span key={i}>{seg}</span>;
                return (
                  <span
                    key={i}
                    role="button"
                    tabIndex={0}
                    onClick={() => { if (!highlighted) { setHighlighted(true); playCorrect(); fireConfetti(); } }}
                    className={`cursor-pointer rounded px-1 transition-all ${
                      highlighted
                        ? "bg-primary text-primary-foreground font-bold animate-pop-in"
                        : "underline decoration-dotted decoration-primary hover:bg-accent"
                    }`}
                  >{seg}</span>
                );
              })}
            </div>

            {/* Drag area */}
            {highlighted && (
              <div className="relative bg-gradient-to-br from-card to-accent/30 border-2 border-dashed border-primary/40 rounded-3xl p-8 min-h-[420px] animate-pop-in">
                {/* Center question / drop target */}
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const text = e.dataTransfer.getData("text/plain");
                    const a = q.answers.find((x) => x.text === text);
                    if (a) handleDrop(a.text, a.correct);
                  }}
                  className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] md:w-[380px] min-h-[140px] rounded-2xl bg-card border-4 ${
                    drop?.ok ? "border-primary shadow-glow" : "border-primary/60"
                  } shadow-elegant flex flex-col items-center justify-center p-5 text-center`}
                  dir="ltr"
                >
                  <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Question</div>
                  <div className="font-extrabold text-foreground text-base md:text-lg">{q.question}</div>
                  {drop?.ok && (
                    <div className="mt-3 px-3 py-1 rounded-full bg-primary text-primary-foreground text-sm font-bold animate-pop-in">{drop.text}</div>
                  )}
                </div>

                {/* Scattered draggable answers (positioned around the center) */}
                {q.answers.map((a, i) => {
                  const positions = [
                    "left-2 top-2 md:left-6 md:top-6",
                    "right-2 top-2 md:right-6 md:top-6",
                    "left-1/2 -translate-x-1/2 bottom-4 md:bottom-6",
                  ];
                  return (
                    <div
                      key={i}
                      draggable={!drop?.ok}
                      onDragStart={(e) => e.dataTransfer.setData("text/plain", a.text)}
                      className={`absolute ${positions[i]} max-w-[220px] md:max-w-[260px] cursor-grab active:cursor-grabbing select-none bg-card border-2 border-border rounded-xl px-4 py-3 shadow-soft hover:shadow-elegant hover:border-primary transition-all text-sm md:text-base font-medium text-foreground ${
                        drop?.ok && a.correct ? "opacity-40" : ""
                      }`}
                      dir="ltr"
                    >
                      {String.fromCharCode(97 + i)}. {a.text}
                    </div>
                  );
                })}

                {feedback && (
                  <div className={`absolute left-1/2 -translate-x-1/2 bottom-2 px-5 py-2 rounded-full font-bold animate-pop-in shadow-elegant ${
                    drop?.ok ? "bg-primary text-primary-foreground" : "bg-destructive text-destructive-foreground"
                  }`}>{feedback}</div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-10 animate-pop-in">
            <Trophy className="w-16 h-16 text-primary mx-auto mb-4" />
            <h2 className="text-4xl font-extrabold mb-2 text-foreground">All done!</h2>
            <p className="text-muted-foreground mb-6">Great work — you matched every connector and answer.</p>
            <div className="flex gap-3 justify-center flex-wrap">
              <Button onClick={restart} className="rounded-full">Play again</Button>
              <Button onClick={() => navigate(`/module/${moduleId}/games`)} variant="outline" className="rounded-full">Back to Practice</Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
