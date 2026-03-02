// src/services/omdb.js

const API_KEY = import.meta.env.VITE_OMDB_KEY;
const BASE = "https://www.omdbapi.com/";

// helper: bikin query string tanpa param kosong
function buildParams(obj) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    const s = String(v).trim();
    if (!s) continue;
    params.set(k, s);
  }
  return params;
}

// optional: validasi supaya gampang debug kalau env di Vercel lupa diset
function requireKey() {
  if (!API_KEY) {
    // ini akan kelihatan di console kalau ada bug env
    throw new Error(
      "Missing VITE_OMDB_KEY. Set it in .env.local (local) or Vercel Environment Variables (production).",
    );
  }
}

export function omdbSearch(q, page = 1, extra = {}) {
  requireKey();
  const params = buildParams({
    apikey: API_KEY,
    s: q,
    page: String(page),
    type: extra.type || undefined,
    y: extra.y || undefined,
  });
  return `${BASE}?${params.toString()}`;
}

export function omdbById(id) {
  requireKey();
  const params = buildParams({
    apikey: API_KEY,
    i: id,
    plot: "full",
  });
  return `${BASE}?${params.toString()}`;
}
