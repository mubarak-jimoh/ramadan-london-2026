# Ramadan London 2027 release checklist

## Content and dates

- [ ] Run `npm run content:validate` on a fresh network connection.
- [ ] Review `content-versions.json` and confirm QuranEnc translation version and update timestamp.
- [ ] Confirm English and Arabic HadeethEnc responses include text, explanation and grade.
- [ ] Confirm IslamHouse book 39062 (English) and book 2842277 (Arabic) have current official PDF attachments.
- [ ] Confirm QuranEnc Rowwad English and Al-Yaseer Arabic tafsir versions are current and visible beside every record.
- [ ] Confirm HadeethEnc category 268 returns English and Arabic records with source attribution, explanation and grade fields where supplied.
- [ ] Confirm the East London Mosque / London Unified 2027 snapshot still matches the official published page; do not add mosque data without an official source.
- [ ] Confirm the calendar renders both provisional 29- and 30-day calculated views and clearly labels the official mosque source's 29-day coverage.
- [ ] Run `npm run content:monitor` and inspect any version, fingerprint, missing-field or unavailable-source alert before updating the baseline.
- [ ] Confirm the `.ics` export uses `Europe/London`, reflects the selected source and omits (rather than invents) unavailable official mosque times.
- [ ] Confirm the “Report an issue” dialog pre-fills the relevant source/reference/version, supports review, and opens the official email route only after user action.
- [ ] Confirm `sharing.html` links to the production URL and the existing print-ready poster, WhatsApp and Instagram assets without endorsement claims.
- [ ] Confirm the provisional Ramadan date notice is still appropriate and update it only after the relevant moon-sighting authority confirms dates.
- [ ] Report every source issue to `admin@islamhouse.com`; do not silently edit source text.

## Engineering

- [ ] Run `npm run check`, `npm test` and `npm run build`.
- [ ] Serve with `npm run serve` and verify the production-like HTTP origin.
- [ ] Test API failures by blocking each provider and verify an explicit unavailable state with no invented content.
- [ ] Check that bookmarks, tracker, theme and language stay local to the device.
- [ ] Confirm optional Suhoor, Iftar and Quran notifications require explicit permission and disclose the open-browser limitation.
- [ ] Verify no secrets, API keys or user identifiers are present in the repository; analytics must remain the documented aggregate pageview integration only.
- [ ] Verify the CSP, safe bookmark links and no-registration core path.

## Browser and accessibility QA

- [ ] Test 390px mobile, 768px tablet and desktop layouts.
- [ ] Test English LTR and Arabic RTL, including Quran/Hadith typography and controls.
- [ ] Test keyboard focus, buttons, form labels, table caption, iframe title and reduced-motion expectations.
- [ ] Test navigation anchors, Quran load/search, hadith search/category/detail, bookmark/share, dua page controls and tracker reset.
- [ ] Check browser console for errors and network failures.
- [ ] Verify the service worker caches the app shell and the app remains useful offline after one successful load.
- [ ] Verify PNG Open Graph/Twitter cards are served from the final public origin and sharing text retains source/version attribution.
- [ ] Capture fresh screenshots of dashboard, Quran reader, Arabic RTL view and mobile layout.

## Deployment

- [ ] Deploy the repository root to the chosen static host with HTTPS enabled.
- [ ] Configure SPA/static fallback to `index.html` only if the host requires it.
- [ ] Smoke-test the deployed URL in a private window.
- [ ] Keep this feature branch for review; do not merge, force-push or publish without explicit approval.
