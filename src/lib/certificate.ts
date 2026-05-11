// Single-source-of-truth certificate viewer.
// Renders a beautiful Hebrew-friendly certificate in an inline modal (no popup
// windows). Single "Print / Save as PDF" button; A4 portrait when printed.
// Hebrew renders natively because we keep it as live HTML, not embedded fonts.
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

  // Remove any previous certificate overlay/print frame
  document.querySelectorAll(".__cert-overlay,.__cert-print").forEach((n) => n.remove());

  const overlay = document.createElement("div");
  overlay.className = "__cert-overlay";
  overlay.style.cssText = `position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.7);
    display:flex;align-items:center;justify-content:center;backdrop-filter:blur(6px);padding:16px;
    font-family:'Rubik',system-ui,sans-serif`;

  overlay.innerHTML = `
    <div style="background:#fff;border-radius:18px;width:min(900px,100%);max-height:95vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.5)">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 16px;border-bottom:1px solid #e5e7eb;background:#f9fafb;flex-shrink:0">
        <strong style="font-size:15px">תעודת השלמה — Module ${moduleId}</strong>
        <div style="display:flex;gap:8px">
          <button data-action="print" style="background:#16a34a;color:#fff;border:0;padding:8px 18px;border-radius:999px;font-weight:700;cursor:pointer;font-family:inherit">הדפס / שמור כ-PDF</button>
          <button data-action="close" style="background:#fff;color:#16a34a;border:2px solid #16a34a;padding:6px 18px;border-radius:999px;font-weight:700;cursor:pointer;font-family:inherit">סגור</button>
        </div>
      </div>
      <div class="__cert-scroll" style="flex:1;overflow:auto;background:#f0fdf4;padding:24px;display:flex;justify-content:center;align-items:flex-start">
        ${certHtml(moduleId, stages, completed, date)}
      </div>
    </div>`;

  document.body.appendChild(overlay);
  overlay.querySelector('[data-action="close"]')?.addEventListener("click", () => overlay.remove());
  overlay.querySelector('[data-action="print"]')?.addEventListener("click", () => printA4(moduleId, stages, completed, date));
}

// A4 portrait dimensions: 210mm × 297mm. Built to fit one page exactly.
function certHtml(moduleId: string, stages: any[], completed: number, date: string) {
  return `
  <div class="__cert-page" style="width:210mm;min-height:297mm;background:linear-gradient(135deg,#ffffff,#f7fee7);
    border:10px double #16a34a;border-radius:14px;padding:24mm 18mm;box-sizing:border-box;
    box-shadow:0 30px 80px -30px rgba(22,163,74,.45);position:relative;direction:rtl">
    <div style="position:absolute;top:14mm;left:14mm;background:linear-gradient(135deg,#16a34a,#84cc16);color:#fff;padding:6px 18px;border-radius:999px;font-weight:700;font-size:11px;letter-spacing:1px">SUPER ENGLISH</div>
    <h1 style="font-size:40px;font-weight:900;margin:6mm 0 2mm;color:#14532d;text-align:center">תעודת השלמה</h1>
    <div style="text-align:center;color:#374151;font-size:15px;margin-bottom:6mm" dir="ltr">Certificate of Achievement — Bagrut English Preparation</div>
    <div style="text-align:center;font-size:22px;font-weight:800;color:#16a34a;margin:4mm 0 8mm">Module ${moduleId}</div>
    <ul style="list-style:none;padding:0;margin:0 auto 6mm;max-width:160mm;display:grid;grid-template-columns:1fr 1fr;gap:6px 22px">
      ${stages.map((s) => `<li style="display:flex;align-items:center;gap:10px;font-size:13px;color:#1f2937">
        <span style="width:22px;height:22px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-weight:900;color:#fff;flex-shrink:0;background:${s.done ? "#16a34a" : "#d1d5db"}">${s.done ? "✓" : "·"}</span>
        <span>${s.label} <small style="color:#6b7280;direction:ltr">(${s.labelEn})</small></span>
      </li>`).join("")}
    </ul>
    <div style="text-align:center;font-size:18px;font-weight:800;color:#14532d;margin:6mm 0">הושלמו ${completed} מתוך ${stages.length} שלבים</div>
    <div style="position:absolute;bottom:24mm;left:18mm;width:32mm;height:32mm;border-radius:50%;background:radial-gradient(circle,#16a34a,#14532d);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900;font-size:11px;text-align:center;box-shadow:0 8px 24px rgba(22,163,74,.4);transform:rotate(-12deg)">SUPER<br>ENGLISH<br>★ ★ ★</div>
    <div style="position:absolute;bottom:14mm;right:18mm;left:18mm;display:flex;justify-content:space-between;color:#6b7280;font-size:11px">
      <span>תאריך: ${date}</span><span>Module ${moduleId}</span>
    </div>
  </div>`;
}

// Use a hidden iframe to print only the certificate, in A4 portrait, without
// duplicating UI buttons. Removes itself after print.
function printA4(moduleId: string, stages: any[], completed: number, date: string) {
  document.querySelectorAll(".__cert-print").forEach((n) => n.remove());
  const iframe = document.createElement("iframe");
  iframe.className = "__cert-print";
  iframe.setAttribute("aria-hidden", "true");
  iframe.style.cssText = "position:fixed;width:0;height:0;border:0;left:-9999px;top:-9999px";
  document.body.appendChild(iframe);
  const doc = iframe.contentDocument!;
  doc.open();
  doc.write(`<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8">
    <title>Certificate</title>
    <link href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;700;900&display=swap" rel="stylesheet">
    <style>
      @page { size: A4 portrait; margin: 0; }
      html,body{margin:0;padding:0;background:#fff;font-family:'Rubik',system-ui,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
      .__cert-page{margin:0 auto}
    </style>
  </head><body>${certHtml(moduleId, stages, completed, date)}</body></html>`);
  doc.close();
  const doPrint = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      setTimeout(() => iframe.remove(), 1000);
    }
  };
  // wait for fonts/layout
  setTimeout(doPrint, 350);
}
