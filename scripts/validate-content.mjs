import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { EAST_LONDON_SOURCE, EAST_LONDON_TIMETABLE } from "../data/east-london-2027.js";

const root = join(fileURLToPath(new URL("..", import.meta.url)));
const reportPath = join(root, "content-versions.json");
const checkOnly = process.argv.includes("--check");
const issues = [];
const stableHash = (value) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
async function getJson(url) { const response = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(20000) }); if (!response.ok) throw new Error(`${response.status} ${response.statusText}`); return response.json(); }
async function getText(url) { const response = await fetch(url, { headers: { Accept: "text/html" }, signal: AbortSignal.timeout(20000) }); if (!response.ok) throw new Error(`${response.status} ${response.statusText}`); return response.text(); }
async function check(label, fn) { try { return await fn(); } catch (error) { issues.push(`${label}: ${error.message}`); return null; } }
function pageVersion(html) { return html?.match(/Version[\s\S]{0,160}?V?([0-9]+(?:\.[0-9]+)+)/i)?.[1] || null; }
function pageTitle(html) { return html?.match(/<h1[^>]*>\s*([^<]+?)\s*<\/h1>/i)?.[1]?.trim() || null; }
function required(value, label) { if (value === undefined || value === null || value === "") issues.push(`${label}: required field is missing`); return value; }

const quranList = await check("QuranEnc available translations", () => getJson("https://quranenc.com/api/v1/translations/list/en?localization=en"));
const englishRowwad = quranList?.translations?.find((item) => item.key === "english_rwwad");
if (!englishRowwad) issues.push("QuranEnc translations: english_rwwad was not returned by the supported metadata endpoint");
required(englishRowwad?.version, "QuranEnc Rowwad version");
const quranRowwadSample = await check("QuranEnc Rowwad sample ayah", () => getJson("https://quranenc.com/api/v1/translation/aya/english_rwwad/2/183"));
if (!quranRowwadSample?.result?.arabic_text || !quranRowwadSample?.result?.translation) issues.push("QuranEnc Rowwad sample: missing Arabic or translation text");

const yaseerPage = await check("QuranEnc Al-Yaseer edition page", () => getText("https://quranenc.com/en/browse/arabic_yaseer"));
const yaseerVersion = pageVersion(yaseerPage);
if (!yaseerPage?.includes("Al-Yaseer in At-Tafseer")) issues.push("QuranEnc Al-Yaseer page: official title was not found");
if (!yaseerVersion) issues.push("QuranEnc Al-Yaseer page: version number was not found");
const quranYaseerSample = await check("QuranEnc Al-Yaseer sample ayah", () => getJson("https://quranenc.com/api/v1/translation/aya/arabic_yaseer/2/183"));
if (!quranYaseerSample?.result?.arabic_text || !quranYaseerSample?.result?.translation) issues.push("QuranEnc Al-Yaseer sample: missing original Arabic or tafsir text");

const duaCategoryEn = await check("HadeethEnc dhikr and dua English category", () => getJson("https://hadeethenc.com/api/v1/hadeeths/list/?language=en&category_id=268&page=1&per_page=50"));
const duaCategoryAr = await check("HadeethEnc dhikr and dua Arabic category", () => getJson("https://hadeethenc.com/api/v1/hadeeths/list/?language=ar&category_id=268&page=1&per_page=50"));
if (!duaCategoryEn?.data?.length) issues.push("HadeethEnc English category 268: no records returned");
if (!duaCategoryAr?.data?.length) issues.push("HadeethEnc Arabic category 268: no records returned");
for (const [language, records] of [["English", duaCategoryEn?.data], ["Arabic", duaCategoryAr?.data]]) for (const record of records || []) { required(record.id, `HadeethEnc ${language} category record id`); required(record.title, `HadeethEnc ${language} category record title`); }
const hadithEn = await check("HadeethEnc English dhikr and dua detail", () => getJson("https://hadeethenc.com/api/v1/hadeeths/one/?id=3567&language=en"));
const hadithAr = await check("HadeethEnc Arabic dhikr and dua detail", () => getJson("https://hadeethenc.com/api/v1/hadeeths/one/?id=3567&language=ar"));
for (const [label, data] of [["English", hadithEn], ["Arabic", hadithAr]]) if (!data?.hadeeth || !data?.grade || !data?.explanation) issues.push(`HadeethEnc ${label} dhikr/dua detail: missing hadith, grade or explanation`);

const islamHouseEn = await check("IslamHouse Hisn al-Muslim English book 39062", () => getJson("https://api3.islamhouse.com/v3/paV29H2gm56kvLP/main/get-item/39062/en/json"));
const islamHouseAr = await check("IslamHouse Hisn al-Muslim Arabic book 2842277", () => getJson("https://api3.islamhouse.com/v3/paV29H2gm56kvLP/main/get-item/2842277/ar/json"));
for (const [label, data, locale] of [["English", islamHouseEn, "en"], ["Arabic", islamHouseAr, "ar"]]) { if (!data?.attachments?.length || !data?.locales?.includes(locale)) issues.push(`IslamHouse ${label} book: missing locale or official PDF attachment`); required(data?.title, `IslamHouse ${label} title`); required(data?.attachments?.[0]?.url, `IslamHouse ${label} PDF URL`); }

const eastLondonPage = await check("East London Mosque Ramadan 2027 timetable", () => getText(EAST_LONDON_SOURCE.url));
if (!eastLondonPage?.includes("08/02/2027") || !eastLondonPage?.includes("5:47") || !eastLondonPage?.includes("08/03/2027") || !eastLondonPage?.includes("4:50")) issues.push("East London Mosque timetable: official page no longer contains the published Ramadan 2027 snapshot anchors");

const fingerprints = {
  quranRowwad: { version: englishRowwad?.version || null, metadata: stableHash({ key: englishRowwad?.key, title: englishRowwad?.title, version: englishRowwad?.version, lastUpdate: englishRowwad?.last_update }), sample: stableHash(quranRowwadSample?.result || null) },
  quranYaseer: { version: yaseerVersion, title: pageTitle(yaseerPage), sample: stableHash(quranYaseerSample?.result || null) },
  hadeethencCategory: { english: stableHash(duaCategoryEn?.data || null), arabic: stableHash(duaCategoryAr?.data || null), detailEnglish: stableHash(hadithEn || null), detailArabic: stableHash(hadithAr || null) },
  islamhouseBooks: { english: stableHash({ title: islamHouseEn?.title, locales: islamHouseEn?.locales, attachments: islamHouseEn?.attachments }), arabic: stableHash({ title: islamHouseAr?.title, locales: islamHouseAr?.locales, attachments: islamHouseAr?.attachments }) },
  prayerTimetable: { source: EAST_LONDON_SOURCE.name, page: EAST_LONDON_SOURCE.url, rows: stableHash(EAST_LONDON_TIMETABLE) },
};

let previous = null;
try { previous = JSON.parse(await readFile(reportPath, "utf8")); } catch { /* The first release run creates the baseline. */ }
const changes = [];
if (checkOnly && !previous?.fingerprints) changes.push("content-versions.json has no fingerprints baseline; run npm run content:validate and review the result");
if (checkOnly && previous?.fingerprints) for (const key of Object.keys(fingerprints)) if (JSON.stringify(previous.fingerprints[key]) !== JSON.stringify(fingerprints[key])) changes.push(`${key}: official metadata or content fingerprint changed`);
if (checkOnly && changes.length) issues.push(...changes.map((change) => `Attention required: ${change}`));

const report = {
  checkedAt: new Date().toISOString(),
  policy: "Official content is rendered from source APIs or official IslamHouse attachments. No religious text is generated, paraphrased or modified by this app.",
  monitoring: { checkCommand: "npm run content:monitor", releaseCommand: "npm run content:validate", automaticPublishing: false, changeDetection: "version, required fields, availability and SHA-256 fingerprints of official metadata, samples and category records" },
  sources: {
    quranenc: { endpoint: "https://quranenc.com/api/v1", editions: { englishRowwad: { key: englishRowwad?.key || "english_rwwad", title: englishRowwad?.title || null, version: englishRowwad?.version || null, lastUpdate: englishRowwad?.last_update || null, page: "https://quranenc.com/en/browse/english_rwwad" }, arabicYaseer: { key: "arabic_yaseer", title: pageTitle(yaseerPage) || "Al-Yaseer in At-Tafseer", version: yaseerVersion, page: "https://quranenc.com/en/browse/arabic_yaseer", contentType: "Arabic tafsir" } }, sample: "2:183" },
    hadeethenc: { endpoint: "https://hadeethenc.com/api/v1", categoryId: 268, categoryUrls: { en: "https://hadeethenc.com/en/browse/category/268", ar: "https://hadeethenc.com/ar/browse/category/268" }, sampleId: "3567", languages: ["en", "ar"], grade: hadithEn?.grade || null },
    islamhouse: { endpoint: "https://api3.islamhouse.com/v3", englishBookId: 39062, arabicBookId: 2842277, titleEnglish: islamHouseEn?.title || null, titleArabic: islamHouseAr?.title || null, attachments: { en: islamHouseEn?.attachments?.[0]?.url || null, ar: islamHouseAr?.attachments?.[0]?.url || null }, attachmentUpdatedAt: { en: islamHouseEn?.attachments?.[0]?.updated_at || null, ar: islamHouseAr?.attachments?.[0]?.updated_at || null }, updatedAt: { en: islamHouseEn?.update_date || null, ar: islamHouseAr?.update_date || null } },
    prayerTimetable: { source: EAST_LONDON_SOURCE.name, page: EAST_LONDON_SOURCE.url, snapshotDays: EAST_LONDON_TIMETABLE.length, dates: { first: EAST_LONDON_TIMETABLE[0]?.date || null, last: EAST_LONDON_TIMETABLE.at(-1)?.date || null } },
  },
  fingerprints,
  changes,
  issues,
};
if (!checkOnly) await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`);
if (issues.length) { console.error(`Content ${checkOnly ? "monitor" : "audit"} failed:`); issues.forEach((issue) => console.error(`- ${issue}`)); console.error("Do not publish changed or incomplete religious content. Record source issues and report them to admin@islamhouse.com before release."); process.exitCode = 1; } else console.log(`Content ${checkOnly ? "monitor" : "audit"} passed at ${report.checkedAt}; QuranEnc Rowwad v${englishRowwad?.version}; Al-Yaseer v${yaseerVersion}; HadeethEnc category 268 verified.`);
