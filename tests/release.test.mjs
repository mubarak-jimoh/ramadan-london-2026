import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const app = await readFile(new URL("../app.js", import.meta.url), "utf8");
const api = await readFile(new URL("../api.js", import.meta.url), "utf8");
const styles = await readFile(new URL("../styles.css", import.meta.url), "utf8");
const netlify = await readFile(new URL("../netlify.toml", import.meta.url), "utf8");
const sharing = await readFile(new URL("../sharing.html", import.meta.url), "utf8");
const workflow = await readFile(new URL("../.github/workflows/content-monitor.yml", import.meta.url), "utf8");
const sitemap = await readFile(new URL("../sitemap.xml", import.meta.url), "utf8");
const robots = await readFile(new URL("../robots.txt", import.meta.url), "utf8");
const manifest = JSON.parse(await readFile(new URL("../manifest.webmanifest", import.meta.url), "utf8"));
const versions = JSON.parse(await readFile(new URL("../content-versions.json", import.meta.url), "utf8"));

test("release shell contains required attribution and provisional-date language", () => {
  assert.match(html, /quranenc\.com\/en\/home\/api/);
  assert.match(html, /hadeethenc\.com\/en\/api-docs/);
  assert.match(html, /IslamHouse\.com/);
  assert.match(html, /39062/);
  assert.match(html, /2842277/);
  assert.match(html, /category\/268/);
  assert.doesNotMatch(html, /2846907|english_saheeh/);
  assert.match(html, /Provisional dates/);
  assert.match(html, /social-card\.png/);
  assert.match(netlify, /Content-Security-Policy/);
  assert.match(html, /No account required/);
  assert.match(html, /reminders/i);
  assert.match(html, /29 or 30|٢٩ أو ٣٠/);
  assert.doesNotMatch(html, /Ramadan 2027 preview|معاينة رمضان/);
  assert.match(html, /ramadan-london-2027\.netlify\.app/);
  assert.match(app, /function updateConnectionStatus\(offline = null\)/);
  assert.match(app, /ramadan:cache-fallback/);
  assert.match(app, /updateConnectionStatus\(true\)/);
  assert.match(app, /ramadan:cache-fallback.*!navigator\.onLine/);
  assert.match(app, /offline.*updateConnectionStatus\(true\)/);
  assert.match(api, /ramadan:cache-fallback/);
  assert.doesNotMatch(app, /bar\.hidden = navigator\.onLine/);
  assert.match(styles, /\.offline-bar\[hidden\]\s*\{\s*display:\s*none/);
  assert.doesNotMatch(html, /Lorem ipsum|Coming soon|TODO|FIXME/);
  assert.match(html, /reportDialog/);
  assert.match(html, /downloadCalendarButton/);
  assert.match(html, /sharing\.html/);
  assert.match(sharing, /ramadanlondon\.netlify\.app/);
  assert.match(sharing, /IslamHouse.*QuranEnc.*HadeethEnc/s);
  assert.doesNotMatch(netlify, /radiant-frangollo|ramadan-london-2026/);
  assert.doesNotMatch(sitemap + robots, /radiant-frangollo|ramadan-london-2026/);
  assert.match(sitemap, /sharing\.html/);
  assert.match(workflow, /schedule:/);
  assert.match(workflow, /npm run content:monitor/);
});

test("PWA manifest is free, standalone and installable", () => {
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.icons[0].src, "icon.svg");
  assert.equal(manifest.offers, undefined);
});

test("Umami integration is real, production-scoped and aggregate-only", () => {
  assert.match(html, /src="https:\/\/cloud\.umami\.is\/script\.js"/);
  assert.match(html, /data-website-id="9ca52344-152b-4709-a562-f41ecce68d0b"/);
  assert.match(html, /data-domains="ramadan-london-2027\.netlify\.app"/);
  assert.match(html, /data-exclude-search="true"/);
  assert.match(html, /data-exclude-hash="true"/);
  assert.doesNotMatch(html, /YOUR_WEBSITE_ID|G-[A-Z0-9]+/);
  assert.match(netlify, /https:\/\/cloud\.umami\.is/);
  assert.match(netlify, /https:\/\/gateway\.umami\.is/);
  assert.doesNotMatch(app, /track\(|identify\(|data-website-id/);
});

test("content audit report has all three official sources and no recorded issues", () => {
  assert.ok(versions.checkedAt);
  assert.equal(versions.sources.quranenc.editions.englishRowwad.version, "1.0.22");
  assert.equal(versions.sources.quranenc.editions.arabicYaseer.version, "1.0.22");
  assert.equal(versions.sources.hadeethenc.categoryId, 268);
  assert.equal(versions.sources.islamhouse.englishBookId, 39062);
  assert.equal(versions.sources.islamhouse.arabicBookId, 2842277);
  assert.deepEqual(versions.issues, []);
  assert.ok(versions.fingerprints);
});
