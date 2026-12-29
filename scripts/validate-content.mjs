import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL("..", import.meta.url)));
const issues = [];
async function getJson(url) {
  const response = await fetch(url, { headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
  return response.json();
}
async function check(label, fn) {
  try { return await fn(); } catch (error) { issues.push(`${label}: ${error.message}`); return null; }
}

const quranTranslations = await check("QuranEnc translations", () => getJson("https://quranenc.com/api/v1/translations/list/en?localization=en"));
const englishSaheeh = quranTranslations?.translations?.find((item) => item.key === "english_saheeh");
if (!englishSaheeh) issues.push("QuranEnc translations: english_saheeh was not returned");
const quranSample = await check("QuranEnc sample ayah", () => getJson("https://quranenc.com/api/v1/translation/aya/english_saheeh/2/183"));
if (!quranSample?.result?.arabic_text || !quranSample?.result?.translation) issues.push("QuranEnc sample ayah: missing Arabic or translation text");

const hadithEn = await check("HadeethEnc English hadith", () => getJson("https://hadeethenc.com/api/v1/hadeeths/one/?id=4560&language=en"));
const hadithAr = await check("HadeethEnc Arabic hadith", () => getJson("https://hadeethenc.com/api/v1/hadeeths/one/?id=4560&language=ar"));
for (const [label, data] of [["English", hadithEn], ["Arabic", hadithAr]]) if (!data?.hadeeth || !data?.grade || !data?.explanation) issues.push(`HadeethEnc ${label} hadith: missing required fields`);

const islamHouseEn = await check("IslamHouse Hisn al-Muslim English", () => getJson("https://api3.islamhouse.com/v3/paV29H2gm56kvLP/main/get-item/2846907/en/json"));
const islamHouseAr = await check("IslamHouse Hisn al-Muslim Arabic", () => getJson("https://api3.islamhouse.com/v3/paV29H2gm56kvLP/main/get-item/2846907/ar/json"));
for (const [label, data] of [["English", islamHouseEn], ["Arabic", islamHouseAr]]) if (!data?.attachments?.length || !data?.locales?.includes(label === "English" ? "en" : "ar")) issues.push(`IslamHouse ${label} book: missing locale or attachment`);

const report = {
  checkedAt: new Date().toISOString(),
  policy: "Official content is rendered from source APIs or the official Hisn al-Muslim attachment. No religious text is generated or modified by this app.",
  sources: {
    quranenc: { endpoint: "https://quranenc.com/api/v1", translationKey: englishSaheeh?.key || null, translationTitle: englishSaheeh?.title || null, version: englishSaheeh?.version || null, lastUpdate: englishSaheeh?.last_update || null, sample: "2:183" },
    hadeethenc: { endpoint: "https://hadeethenc.com/api/v1", sampleId: "4560", languages: ["en", "ar"], grade: hadithEn?.grade || null },
    islamhouse: { endpoint: "https://api3.islamhouse.com/v3", bookId: 2846907, titleEnglish: islamHouseEn?.title || null, titleArabic: islamHouseAr?.title || null, attachment: islamHouseEn?.attachments?.[0]?.url || null, updatedAt: islamHouseEn?.update_date || null },
  },
  issues,
};
await writeFile(join(root, "content-versions.json"), `${JSON.stringify(report, null, 2)}\n`);
if (issues.length) { console.error("Content audit failed:"); issues.forEach((issue) => console.error(`- ${issue}`)); console.error("Report source issues to admin@islamhouse.com before release."); process.exitCode = 1; } else { console.log(`Content audit passed at ${report.checkedAt}; QuranEnc v${englishSaheeh.version}.`); }
