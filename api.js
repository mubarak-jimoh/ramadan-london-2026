const CACHE_PREFIX = "ramadan-london:cache:";
const DEFAULT_MAX_AGE = 1000 * 60 * 60 * 24;

function readCache(key, maxAge) {
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!raw) return null;
    const cached = JSON.parse(raw);
    if (Date.now() - cached.savedAt > maxAge) return null;
    return cached.value;
  } catch {
    return null;
  }
}

function writeCache(key, value) {
  try {
    localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify({ savedAt: Date.now(), value }));
  } catch {
    // Private browsing or a full storage quota should never block the app.
  }
}

export async function fetchJson(url, { cacheKey = url, maxAge = DEFAULT_MAX_AGE, timeout = 12000, allowStale = true } = {}) {
  const cached = readCache(cacheKey, maxAge);
  if (cached) return { data: cached, fromCache: true };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, { signal: controller.signal, headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`Request failed (${response.status})`);
    const data = await response.json();
    writeCache(cacheKey, data);
    return { data, fromCache: false };
  } catch (error) {
    const stale = allowStale ? readAnyCache(cacheKey) : null;
    if (stale) return { data: stale, fromCache: true, stale: true };
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

function readAnyCache(key) {
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${key}`);
    return raw ? JSON.parse(raw).value : null;
  } catch {
    return null;
  }
}

export const quranUrl = (path) => `https://quranenc.com/api/v1/${path}`;
export const hadithUrl = (path) => `https://hadeethenc.com/api/v1/${path}`;
export const prayerUrl = (date, method = 3) => {
  const [year, month, day] = date.split("-");
  return `https://api.aladhan.com/v1/timingsByCity/${day}-${month}-${year}?city=London&country=United%20Kingdom&method=${method}&school=0&timezonestring=Europe%2FLondon&iso8601=true`;
};
export const calendarUrl = (year, month, method = 3) => `https://api.aladhan.com/v1/calendarByCity/${year}/${month}?city=London&country=United%20Kingdom&method=${method}&school=0&timezonestring=Europe%2FLondon&iso8601=true`;
export const islamHouseBookUrl = (language) => `https://api3.islamhouse.com/v3/paV29H2gm56kvLP/main/get-item/2846907/${language}/json`;
export const islamHouseDuaPdf = "https://d1.islamhouse.com/data/en/ih_books/single/risala_en_hisnulmuslim.pdf";
