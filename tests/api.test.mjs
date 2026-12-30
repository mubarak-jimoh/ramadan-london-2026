import test from "node:test";
import assert from "node:assert/strict";
import { calendarUrl, fetchJson, prayerUrl, islamHouseBookUrl, islamHouseBookPageUrl, hadithCategoryUrl, QURAN_ENGLISH_KEY, QURAN_TAFSIR_KEY } from "../api.js";

const storage = new Map();
globalThis.localStorage = { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: (key) => storage.delete(key) };

test("AlAdhan URLs include method, London timezone and ISO output", () => {
  const url = prayerUrl("2027-02-08", 15);
  assert.match(url, /method=15/);
  assert.match(url, /timezonestring=Europe%2FLondon/);
  assert.match(calendarUrl(2027, 2, 3), /method=3/);
  assert.match(calendarUrl(2027, 2, 3), /iso8601=true/);
});

test("confirmed content sources use the new official resource identifiers", () => {
  assert.equal(QURAN_ENGLISH_KEY, "english_rwwad");
  assert.equal(QURAN_TAFSIR_KEY, "arabic_yaseer");
  assert.match(islamHouseBookUrl("en"), /get-item\/39062\/en\/json/);
  assert.match(islamHouseBookUrl("ar"), /get-item\/2842277\/ar\/json/);
  assert.equal(islamHouseBookPageUrl("en"), "https://islamhouse.com/en/books/39062/");
  assert.equal(islamHouseBookPageUrl("ar"), "https://islamhouse.com/ar/books/2842277/");
  assert.equal(hadithCategoryUrl("en"), "https://hadeethenc.com/en/browse/category/268");
  assert.equal(hadithCategoryUrl("ar"), "https://hadeethenc.com/ar/browse/category/268");
});

test("fetchJson caches successful official responses", async () => {
  const originalFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => { calls += 1; return { ok: true, json: async () => ({ data: { value: "official" } }) }; };
  const first = await fetchJson("https://example.test/content", { cacheKey: "test:success" });
  const second = await fetchJson("https://example.test/content", { cacheKey: "test:success" });
  assert.equal(first.data.data.value, "official");
  assert.equal(second.fromCache, true);
  assert.equal(calls, 1);
  globalThis.fetch = originalFetch;
});

test("fetchJson returns stale cache during an outage without inventing data", async () => {
  storage.set("ramadan-london:cache:2027-v15:test:stale", JSON.stringify({ savedAt: Date.now() - 99_999_999, value: { source: "official-cache" } }));
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error("offline"); };
  const response = await fetchJson("https://example.test/outage", { cacheKey: "test:stale", maxAge: 1 });
  assert.equal(response.stale, true);
  assert.deepEqual(response.data, { source: "official-cache" });
  globalThis.fetch = originalFetch;
});
