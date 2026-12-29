import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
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
  assert.match(html, /social-card\.svg/);
  assert.doesNotMatch(html, /Lorem ipsum|Coming soon|TODO|FIXME/);
});

test("PWA manifest is free, standalone and installable", () => {
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.icons[0].src, "icon.svg");
  assert.equal(manifest.offers, undefined);
});

test("content audit report has all three official sources and no recorded issues", () => {
  assert.ok(versions.checkedAt);
  assert.equal(versions.sources.quranenc.editions.englishRowwad.version, "1.0.22");
  assert.equal(versions.sources.quranenc.editions.arabicYaseer.version, "1.0.22");
  assert.equal(versions.sources.hadeethenc.categoryId, 268);
  assert.equal(versions.sources.islamhouse.englishBookId, 39062);
  assert.equal(versions.sources.islamhouse.arabicBookId, 2842277);
  assert.deepEqual(versions.issues, []);
});
