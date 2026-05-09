// Fuzzy answer matching for the open question in Stage 5 (and similar).
// Uses fuse.js for offline, library-based fuzzy search — no network required.
import Fuse from "fuse.js";

const norm = (s: string) =>
  s.toLowerCase().trim().replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, " ");

export function isAnswerCloseEnough(user: string, accepted: string[]): boolean {
  const u = norm(user);
  if (!u || u.length < 2) return false;
  const list = accepted.map(norm).filter(Boolean);
  if (!list.length) return false;
  // 1) direct substring containment either way (cheap + intuitive)
  if (list.some((a) => a === u || a.includes(u) || u.includes(a))) return true;
  // 2) token-overlap: at least 60% of accepted answer tokens appear in user answer
  for (const a of list) {
    const aTok = a.split(" ");
    const uTok = new Set(u.split(" "));
    const hits = aTok.filter((t) => uTok.has(t)).length;
    if (aTok.length && hits / aTok.length >= 0.6) return true;
  }
  // 3) fuse.js fuzzy threshold
  const fuse = new Fuse(list, { includeScore: true, threshold: 0.45, distance: 200, ignoreLocation: true });
  const r = fuse.search(u);
  return !!r.length && (r[0].score ?? 1) <= 0.45;
}
