const CACHE_PREFIX = "ramadan-london:cache:";
// Bump only after the official content audit has been reviewed and the release baseline is committed.
// A new namespace makes old localStorage responses unreachable without deleting user preferences.
export const CONTENT_CACHE_VERSION = "2027-v15";
const DEFAULT_MAX_AGE = 1000 * 60 * 60 * 24;
const storageKey = (key) => `${CACHE_PREFIX}${CONTENT_CACHE_VERSION}:${key}`;

function readCache(key, maxAge) {
  try {
    const raw = localStorage.getItem(storageKey(key));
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
    localStorage.setItem(storageKey(key), JSON.stringify({ savedAt: Date.now(), value }));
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
    if (stale) {
      if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("ramadan:cache-fallback"));
      return { data: stale, fromCache: true, stale: true };
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

function readAnyCache(key) {
  try {
    const raw = localStorage.getItem(storageKey(key));
    return raw ? JSON.parse(raw).value : null;
  } catch {
    return null;
  }
}

export const quranUrl = (path) => `https://quranenc.com/api/v1/${path}`;
export const hadithUrl = (path) => `https://hadeethenc.com/api/v1/${path}`;
export const QURAN_ENGLISH_KEY = "english_rwwad";
export const QURAN_TAFSIR_KEY = "arabic_yaseer";
export const prayerUrl = (date, method = 3) => {
  const [year, month, day] = date.split("-");
  return `https://api.aladhan.com/v1/timingsByCity/${day}-${month}-${year}?city=London&country=United%20Kingdom&method=${method}&school=0&timezonestring=Europe%2FLondon&iso8601=true`;
};
export const calendarUrl = (year, month, method = 3) => `https://api.aladhan.com/v1/calendarByCity/${year}/${month}?city=London&country=United%20Kingdom&method=${method}&school=0&timezonestring=Europe%2FLondon&iso8601=true`;
export const islamHouseBookId = (language) => language === "ar" ? 2842277 : 39062;
export const islamHouseBookUrl = (language, bookId = islamHouseBookId(language)) => `https://api3.islamhouse.com/v3/paV29H2gm56kvLP/main/get-item/${bookId}/${language}/json`;
export const islamHouseBookPageUrl = (language, bookId = islamHouseBookId(language)) => `https://islamhouse.com/${language}/books/${bookId}/`;
export const hadithCategoryUrl = (language, categoryId = 268) => `https://hadeethenc.com/${language}/browse/category/${categoryId}`;
