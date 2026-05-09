// Lightweight Express server for persisting admin data to local JSON files on disk.
// Optimized for low-resource environments (single process, JSON file storage, no DB).
// Files are stored under DATA_DIR (default ./data) and survive restarts.
import express from "express";
import cors from "cors";
import helmet from "helmet";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.DATA_DIR || path.resolve(__dirname, "../data");
const FILES_DIR = path.join(DATA_DIR, "files");
const SETTINGS_FILE = path.join(DATA_DIR, "settings.json");
const PORT = process.env.PORT || 4000;
const STATIC_DIR = process.env.STATIC_DIR || path.resolve(__dirname, "../dist");

fs.mkdirSync(FILES_DIR, { recursive: true });

const app = express();
app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: false }));
app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(express.raw({ type: "application/octet-stream", limit: "50mb" }));

const safeKey = (k) => /^[A-Za-z0-9_\-]+$/.test(k);

// ----- Settings (admin data) -----
app.get("/api/settings", (_req, res) => {
  try {
    if (!fs.existsSync(SETTINGS_FILE)) return res.json(null);
    res.type("application/json").send(fs.readFileSync(SETTINGS_FILE, "utf8"));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put("/api/settings", (req, res) => {
  try {
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(req.body, null, 2), "utf8");
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Reset admin password to "1234" — does not require auth (works even if password is lost).
app.post("/api/reset-password", (_req, res) => {
  try {
    let s = {};
    if (fs.existsSync(SETTINGS_FILE)) {
      try { s = JSON.parse(fs.readFileSync(SETTINGS_FILE, "utf8")); } catch {}
    }
    s.adminPassword = "1234";
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(s, null, 2), "utf8");
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ----- Binary files (PDFs / Excel) -----
app.get("/api/files/:key", (req, res) => {
  if (!safeKey(req.params.key)) return res.status(400).end();
  const p = path.join(FILES_DIR, req.params.key);
  if (!fs.existsSync(p)) return res.status(404).end();
  res.sendFile(p);
});

app.head("/api/files/:key", (req, res) => {
  if (!safeKey(req.params.key)) return res.status(400).end();
  res.status(fs.existsSync(path.join(FILES_DIR, req.params.key)) ? 200 : 404).end();
});

app.put("/api/files/:key", (req, res) => {
  if (!safeKey(req.params.key)) return res.status(400).end();
  try {
    fs.writeFileSync(path.join(FILES_DIR, req.params.key), req.body);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete("/api/files/:key", (req, res) => {
  if (!safeKey(req.params.key)) return res.status(400).end();
  const p = path.join(FILES_DIR, req.params.key);
  if (fs.existsSync(p)) fs.unlinkSync(p);
  res.json({ ok: true });
});

// ----- Static frontend (production) -----
if (fs.existsSync(STATIC_DIR)) {
  app.use(express.static(STATIC_DIR, { maxAge: "1h" }));
  app.get("*", (_req, res) => res.sendFile(path.join(STATIC_DIR, "index.html")));
}

app.listen(PORT, () => console.log(`[super-english] server on :${PORT}, data=${DATA_DIR}`));
