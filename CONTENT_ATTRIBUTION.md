# Content attribution and integrity policy

Ramadan London is a consumer interface, not a religious authority. It is not affiliated with, sponsored by or endorsed by IslamHouse.com, QuranEnc.com or HadeethEnc.com, and it does not use their logos.

## Source rules

### Quran translations

- Source: [QuranEnc.com](https://quranenc.com/en/home/api).
- The app retrieves the selected translation and Arabic ayah text from the QuranEnc API.
- Every displayed translation includes `QuranEnc.com`, the translation title and the live version number returned by the API.
- The original response text is not edited. HTML escaping is used only to safely render text in the browser.
- The selected translation metadata is recorded by `npm run content:validate` in `content-versions.json`.

### Hadiths

- Source: [HadeethEnc.com](https://hadeethenc.com/en/api-docs).
- The app retrieves Arabic and English hadith text, explanation and authenticity grade from the API.
- Every hadith card includes `Source: HadeethEnc.com`.
- No hadith is generated, paraphrased, or completed if the source request fails. The app shows an unavailable state instead.

### Hisn al-Muslim duas

- Source: [IslamHouse.com Hisn al-Muslim record](https://islamhouse.com/en/books/2846907/).
- The dua panel embeds the official PDF attachment so Arabic and English text remain exactly as published.
- Every dua panel includes a link back to the original IslamHouse page. The app does not locally rewrite the PDF text.
- The audited IslamHouse book record exposes the publication as a PDF attachment rather than structured dua records, so the app does not invent a searchable transcription or modify the source document.
- The book record, locales and attachment are checked before release by `npm run content:validate`.

## Free access and sharing

All supplied religious content remains free to every user. Sharing adds source attribution and does not place the content behind an account or payment wall. No inappropriate advertising is placed beside Quran or hadith content.

## Reporting errors

Do not correct source text inside the app while continuing to attribute it to the source. Record the URL, content identifier, returned version (for QuranEnc), language and a short description of the suspected error, then report it to `admin@islamhouse.com` or the relevant source team. The release audit should be rerun after the provider confirms an update.
