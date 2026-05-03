// Tiny localStorage cache with TTL — used to avoid re-calling Gemini for
// translations and country content the user has already seen.

const PREFIX = 'gv:';
const DEFAULT_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export function cacheGet(key) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return null;
    const { v, exp } = JSON.parse(raw);
    if (exp && Date.now() > exp) {
      localStorage.removeItem(PREFIX + key);
      return null;
    }
    return v;
  } catch {
    return null;
  }
}

export function cacheSet(key, value, ttl = DEFAULT_TTL_MS) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify({ v: value, exp: Date.now() + ttl }));
  } catch {
    // quota — silently ignore
  }
}

export async function cached(key, ttl, producer) {
  const hit = cacheGet(key);
  if (hit !== null) return hit;
  const v = await producer();
  cacheSet(key, v, ttl);
  return v;
}
