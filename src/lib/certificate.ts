// Generates a beautiful Hebrew-friendly certificate by opening an HTML page in
// a NEW WINDOW. The browser handles Hebrew rendering natively (no jsPDF font
// pain). User can View / Print / "Save as PDF" — nothing downloads automatically.
import { AppSettings, ModuleId, ModuleProgress } from "./settings";

export function openCertificate(moduleId: ModuleId, progress: ModuleProgress, _settings: AppSettings) {
  const stages = [
    { label: "פתיחה", labelEn: "Opening", done: progress.stage1 },
    { label: "הדגמה (בגרות לדוגמה)", labelEn: "Demonstration", done: progress.stage2 },
    { label: "כותרת ורעיונות", labelEn: "Title and ideas", done: progress.stage4 },
    { label: "תאריכים, שמות ומספרים", labelEn: "Dates, names and numbers", done: progress.stage5 },
    { label: "פסקאות ראשונה ואחרונה", labelEn: "First and last stanzas", done: progress.stage6 },
    { label: "שאלות קדם-קריאה", labelEn: "Pre-reading questions", done: progress.stage7 },
    { label: "סיכום הטיפים", labelEn: "Summary of tips", done: progress.stage8 },
  ];
  const completed = stages.filter((s) => s.done).length;
  const date = new Date().toLocaleDateString("he-IL");
  const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8">
<title>תעודת השלמה — Module ${moduleId}</title>
<link href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;700;900&display=swap" rel="stylesheet">
<style>
  *{box-sizing:border-box}
  body{margin:0;font-family:'Rubik',system-ui,Arial,sans-serif;background:#f0fdf4;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px}
  .cert{position:relative;width:1100px;max-width:100%;aspect-ratio:1.414/1;background:linear-gradient(135deg,#ffffff 0%,#f7fee7 100%);
    border:14px double #16a34a;border-radius:24px;padding:60px;box-shadow:0 30px 80px -20px rgba(22,163,74,.4);overflow:hidden}
  .cert::before{content:"";position:absolute;inset:0;background:
    radial-gradient(circle at 10% 10%, rgba(22,163,74,.08), transparent 40%),
    radial-gradient(circle at 90% 90%, rgba(132,204,22,.08), transparent 40%);}
  .ribbon{position:absolute;top:24px;right:24px;background:linear-gradient(135deg,#16a34a,#84cc16);color:#fff;padding:8px 24px;border-radius:999px;font-weight:700;font-size:13px;letter-spacing:1px}
  h1{font-size:48px;font-weight:900;margin:0 0 4px;color:#14532d;text-align:center}
  .sub{text-align:center;color:#374151;font-size:18px;margin-bottom:24px}
  .module{text-align:center;font-size:24px;font-weight:800;color:#16a34a;margin:18px 0}
  ul{list-style:none;padding:0;max-width:680px;margin:18px auto;display:grid;grid-template-columns:1fr 1fr;gap:8px 28px}
  li{display:flex;align-items:center;gap:10px;font-size:15px;color:#1f2937}
  li .icon{width:24px;height:24px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-weight:900;color:#fff;flex-shrink:0}
  li.ok .icon{background:#16a34a}
  li.no .icon{background:#d1d5db}
  .summary{text-align:center;font-size:22px;font-weight:800;color:#14532d;margin-top:18px}
  .footer{position:absolute;bottom:32px;left:0;right:0;display:flex;justify-content:space-between;padding:0 60px;color:#6b7280;font-size:13px}
  .seal{position:absolute;bottom:60px;right:60px;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle,#16a34a,#14532d);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900;font-size:14px;text-align:center;box-shadow:0 10px 30px rgba(22,163,74,.4);transform:rotate(-12deg)}
  .actions{position:fixed;top:16px;left:16px;display:flex;gap:8px;z-index:10}
  .actions button{background:#16a34a;color:#fff;border:0;padding:10px 18px;border-radius:999px;font-weight:700;cursor:pointer;font-family:inherit;box-shadow:0 6px 20px rgba(22,163,74,.4)}
  .actions button.secondary{background:#fff;color:#16a34a;border:2px solid #16a34a}
  @media print{.actions{display:none}body{background:#fff;padding:0}.cert{box-shadow:none;border-color:#16a34a}}
</style></head>
<body>
<div class="actions">
  <button onclick="window.print()">🖨️ הדפס / שמור כ-PDF</button>
  <button class="secondary" onclick="window.close()">סגור</button>
</div>
<div class="cert">
  <div class="ribbon">SUPER ENGLISH</div>
  <h1>תעודת השלמה</h1>
  <div class="sub">Certificate of Achievement — Bagrut English Preparation</div>
  <div class="module">Module ${moduleId}</div>
  <ul>${stages.map((s) => `<li class="${s.done ? "ok" : "no"}"><span class="icon">${s.done ? "✓" : "·"}</span><span>${s.label} <small style="color:#6b7280;direction:ltr">(${s.labelEn})</small></span></li>`).join("")}</ul>
  <div class="summary">הושלמו ${completed} מתוך ${stages.length} שלבים</div>
  <div class="seal">SUPER<br>ENGLISH<br>★ ★ ★</div>
  <div class="footer"><span>תאריך: ${date}</span><span>Module ${moduleId}</span></div>
</div>
</body></html>`;
  const w = window.open("", "_blank", "noopener,noreferrer,width=1200,height=900");
  if (w) {
    w.document.open();
    w.document.write(html);
    w.document.close();
    return;
  }
  // Popup blocked → render inline fullscreen overlay using an iframe srcdoc
  const overlay = document.createElement("div");
  overlay.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;backdrop-filter:blur(4px);padding:16px";
  overlay.innerHTML = `
    <div style="background:#fff;border-radius:16px;width:min(1200px,100%);height:min(900px,95vh);display:flex;flex-direction:column;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.4)">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 16px;border-bottom:1px solid #e5e7eb;background:#f9fafb">
        <strong style="font-family:Rubik,system-ui">תעודת השלמה</strong>
        <div style="display:flex;gap:8px">
          <button id="cert-print" style="background:#16a34a;color:#fff;border:0;padding:8px 16px;border-radius:999px;font-weight:700;cursor:pointer">הדפס / שמור כ-PDF</button>
          <button id="cert-close" style="background:#fff;color:#16a34a;border:2px solid #16a34a;padding:6px 16px;border-radius:999px;font-weight:700;cursor:pointer">סגור</button>
        </div>
      </div>
      <iframe id="cert-frame" style="flex:1;border:0;width:100%;height:100%" srcdoc='${html.replace(/'/g, "&#39;")}'></iframe>
    </div>`;
  document.body.appendChild(overlay);
  overlay.querySelector("#cert-close")?.addEventListener("click", () => overlay.remove());
  overlay.querySelector("#cert-print")?.addEventListener("click", () => {
    const f = overlay.querySelector("#cert-frame") as HTMLIFrameElement | null;
    f?.contentWindow?.print();
  });
}
