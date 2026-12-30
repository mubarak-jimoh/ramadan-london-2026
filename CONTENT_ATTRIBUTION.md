# Content attribution and integrity policy

Ramadan London is a consumer interface, not a religious authority. It is not affiliated with, sponsored by or endorsed by IslamHouse.com, QuranEnc.com or HadeethEnc.com, and it does not use their logos.

## Source rules

### Quran translations

- Source: [QuranEnc.com](https://quranenc.com/en/home/api).
- The app retrieves the original Arabic ayah text and the selected official edition from the QuranEnc API: [Rowwad English](https://quranenc.com/en/browse/english_rwwad) and [Al-Yaseer in At-Tafseer](https://quranenc.com/en/browse/arabic_yaseer).
- The original Arabic Quran, Rowwad English translation and Al-Yaseer Arabic tafsir are labelled as separate content types. Every displayed edition includes `QuranEnc.com`, its exact title and version number.
- The original response text is not edited. HTML escaping is used only to safely render text in the browser.
- The selected translation metadata is recorded by `npm run content:validate` in `content-versions.json`.

### Hadiths

- Source: [HadeethEnc.com](https://hadeethenc.com/en/api-docs).
- The app retrieves Arabic and English hadith text, explanation and authenticity grade from the API.
- Every hadith card includes `Source: HadeethEnc.com`.
- No hadith is generated, paraphrased, or completed if the source request fails. The app shows an unavailable state instead.
- The daily dhikr and dua experience uses [category 268 in English](https://hadeethenc.com/en/browse/category/268) and [Arabic](https://hadeethenc.com/ar/browse/category/268), with original hadith text, translation, explanation and grade where supplied.

### Hisn al-Muslim duas

- Source: [IslamHouse.com English Hisn al-Muslim record](https://islamhouse.com/en/books/39062/) and [Arabic record](https://islamhouse.com/ar/books/2842277/).
- The dua panel embeds the current official PDF attachment for the selected language so the book text remains exactly as published.
- Every book panel includes the book title and a direct link back to the original IslamHouse publication. The app does not locally rewrite the PDF text.
- The native searchable library is HadeethEnc category 268. The official Hisn al-Muslim records currently expose PDF attachments rather than structured dua records, so the app does not invent a transcription of the book.
- All supplied content remains free; the app makes no endorsement, sponsorship or joint-development claim about IslamHouse.
- The book record, locales and attachment are checked before release by `npm run content:validate`.

## Free access and sharing

All supplied religious content remains free to every user. Sharing adds source attribution and does not place the content behind an account or payment wall. No inappropriate advertising is placed beside Quran or hadith content.

## Reporting errors

Do not correct source text inside the app while continuing to attribute it to the source. The accessible “Report an issue” dialog pre-fills the current reference, source, version where available and official URL. Users review the report locally, then choose to open an email draft; no report is sent automatically and no account or unnecessary personal information is collected. Record the URL, content identifier, returned version (for QuranEnc), language and a short description of the suspected error, then report it to `admin@islamhouse.com` or the relevant source team. The release audit should be rerun after the provider confirms an update.

## Automated monitoring

`npm run content:validate` refreshes the reviewed `content-versions.json` baseline. `npm run content:monitor` compares the live official endpoints with that baseline and fails on version changes, missing fields, unavailable sources or SHA-256 fingerprints changing in the monitored metadata, sample ayahs, HadeethEnc category records, Hisn al-Muslim attachments or verified mosque snapshot. The scheduled GitHub Action creates one owner-visible issue when attention is required. It never edits the baseline, publishes content or deploys the site automatically. A maintainer must verify the official source, review the change, report errors and intentionally update the baseline.

After a verified content update, the maintainer bumps `CONTENT_CACHE_VERSION` in `api.js` and the service-worker shell version before release. This creates a new cache namespace and safely leaves old responses unused without deleting user bookmarks, progress or preferences. Unverified monitor changes never trigger this bump.
