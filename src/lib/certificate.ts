import jsPDF from "jspdf";
import { AppSettings, ModuleId, ModuleProgress } from "./settings";

export async function generateCertificate(moduleId: ModuleId, progress: ModuleProgress, _settings: AppSettings) {
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();

  // Border
  doc.setDrawColor(122, 199, 79);
  doc.setLineWidth(8);
  doc.rect(20, 20, w - 40, h - 40);
  doc.setLineWidth(2);
  doc.rect(35, 35, w - 70, h - 70);

  doc.setTextColor(34, 80, 20);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(40);
  doc.text("Certificate of Achievement", w / 2, 130, { align: "center" });

  doc.setFontSize(18);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(70, 70, 70);
  doc.text("Super English - Bagrut Preparation", w / 2, 170, { align: "center" });

  doc.setFontSize(22);
  doc.setTextColor(20, 20, 20);
  doc.text(`Module ${moduleId} - Progress Report`, w / 2, 230, { align: "center" });

  const stages = [
    { label: "Opening", done: progress.stage1 },
    { label: "Demonstration (sample exam)", done: progress.stage2 },
    { label: "Title and ideas", done: progress.stage4 },
    { label: "Dates, names and numbers", done: progress.stage5 },
    { label: "First and last stanzas", done: progress.stage6 },
    { label: "Pre-reading questions", done: progress.stage7 },
    { label: "Summary of tips", done: progress.stage8 },
  ];

  doc.setFontSize(14);
  let y = 280;
  stages.forEach((s) => {
    doc.setTextColor(s.done ? 30 : 150, s.done ? 130 : 150, s.done ? 50 : 150);
    doc.text(`${s.done ? "[V]" : "[ ]"}  ${s.label}`, w / 2 - 200, y);
    y += 28;
  });

  const completed = stages.filter((s) => s.done).length;
  doc.setFontSize(16);
  doc.setTextColor(34, 80, 20);
  doc.text(`Completed: ${completed} / ${stages.length} stages`, w / 2, y + 20, { align: "center" });

  doc.setFontSize(12);
  doc.setTextColor(120, 120, 120);
  doc.text(new Date().toLocaleDateString(), w / 2, h - 50, { align: "center" });

  doc.save(`certificate-module-${moduleId}.pdf`);
}
