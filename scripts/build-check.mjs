import { access, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL("..", import.meta.url)));
const required = ["index.html", "sharing.html", "sharing.js", "styles.css", "app.js", "api.js", "logic.js", "data/east-london-2027.js", "manifest.webmanifest", "sw.js", "icon.svg", "social-card.svg", "social-card.png", "robots.txt", "sitemap.xml", "netlify.toml", "content-versions.json"];
for (const file of required) await access(join(root, file));
const html = await readFile(join(root, "index.html"), "utf8");
for (const asset of ["styles.css", "app.js", "manifest.webmanifest", "social-card.png"]) {
  if (!html.includes(asset)) throw new Error(`index.html does not reference ${asset}`);
}
for (const phrase of ["Source: QuranEnc.com", "Source: HadeethEnc.com", "IslamHouse.com", "Provisional dates", "2027"]) {
  if (!html.includes(phrase) && !html.includes(phrase.replace("Source: ", ""))) throw new Error(`index.html is missing required release phrase: ${phrase}`);
}
const versions = JSON.parse(await readFile(join(root, "content-versions.json"), "utf8"));
if (!versions.checkedAt || !versions.sources?.quranenc || !versions.sources?.hadeethenc || !versions.sources?.islamhouse) throw new Error("content-versions.json is incomplete; run npm run content:validate");
console.log(`Build check passed: ${required.length} release files present; content audit ${versions.checkedAt}.`);
