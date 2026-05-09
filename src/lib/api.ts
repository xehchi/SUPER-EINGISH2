// Hybrid storage: try Node.js backend (JSON files on disk) first; fall back to
// browser localStorage / IndexedDB if backend is not reachable. This keeps
// everything offline-capable while honouring the "data on disk" requirement
// when running under docker-compose.
import { putFile as idbPut, getFile as idbGet, deleteFile as idbDel } from "./storage";

const API_BASE = (() => {
  // In production behind the same origin, use empty prefix. In Vite dev, hit :4000.
  if (typeof window === "undefined") return "";
  if (import.meta.env.DEV) return "http://localhost:4000";
  return "";
})();

const SETTINGS_KEY = "super_english_settings_v1";

let backendOk: boolean | null = null;
let lastPing = 0;
async function pingBackend(): Promise<boolean> {
  const now = Date.now();
  if (backendOk !== null && now - lastPing < 15000) return backendOk;
  lastPing = now;
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 1200);
    const r = await fetch(`${API_BASE}/api/settings`, { signal: ctl.signal });
    clearTimeout(t);
    backendOk = r.ok || r.status === 404;
  } catch { backendOk = false; }
  return backendOk;
}

export async function apiResetPassword(): Promise<boolean> {
  if (!(await pingBackend())) {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) {
        const s = JSON.parse(raw); s.adminPassword = "1234";
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
      }
    } catch {}
    return true;
  }
  try {
    const r = await fetch(`${API_BASE}/api/reset-password`, { method: "POST" });
    return r.ok;
  } catch { return false; }
}

export async function apiGetSettings(): Promise<any | null> {
  if (await pingBackend()) {
    try {
      const r = await fetch(`${API_BASE}/api/settings`);
      if (r.ok) {
        const txt = await r.text();
        if (txt && txt !== "null") {
          // mirror to local cache
          localStorage.setItem(SETTINGS_KEY, txt);
          return JSON.parse(txt);
        }
      }
    } catch { }
  }
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export async function apiPutSettings(s: any): Promise<void> {
  const json = JSON.stringify(s);
  localStorage.setItem(SETTINGS_KEY, json);
  if (await pingBackend()) {
    try {
      await fetch(`${API_BASE}/api/settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: json,
      });
    } catch { }
  }
}

export async function apiPutFile(key: string, data: ArrayBuffer): Promise<void> {
  // Always cache in IndexedDB for offline access.
  await idbPut(key, data);
  if (await pingBackend()) {
    try {
      await fetch(`${API_BASE}/api/files/${encodeURIComponent(key)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/octet-stream" },
        body: data,
      });
    } catch { }
  }
}

export async function apiGetFile(key: string): Promise<ArrayBuffer | Blob | null> {
  if (await pingBackend()) {
    try {
      const r = await fetch(`${API_BASE}/api/files/${encodeURIComponent(key)}`);
      if (r.ok) {
        const buf = await r.arrayBuffer();
        // mirror locally for offline
        await idbPut(key, buf).catch(() => { });
        return buf;
      }
    } catch { }
  }
  return idbGet(key);
}

export async function apiDeleteFile(key: string): Promise<void> {
  await idbDel(key).catch(() => { });
  if (await pingBackend()) {
    try { await fetch(`${API_BASE}/api/files/${encodeURIComponent(key)}`, { method: "DELETE" }); } catch { }
  }
}
