# Ramadan London 2027

Ramadan London is a static progressive web app for London Muslims. It keeps a fast, no-backend deployment model while adding live prayer times, official Islamic content integrations, a Quran reader, verified hadith search, a private activity tracker, offline app-shell caching and a responsive light/dark interface.

Live site: [ramadanlondon.netlify.app](https://ramadanlondon.netlify.app/)

![Ramadan London Quran reader and Ramadan calendar](artifacts/screenshots/ramadan-2027-confirmed-desktop.png)

![Arabic Quran tafsir in the RTL reader](artifacts/screenshots/ramadan-2027-confirmed-quran-tafsir.png)

![Searchable dhikr and dua library](artifacts/screenshots/ramadan-2027-confirmed-dua-library.png)

## What is included

- London prayer times from AlAdhan using selectable Muslim World League (method 3) or Moonsighting Committee Worldwide (method 15) calculations, plus a clearly labelled official East London Mosque / London Unified Ramadan 2027 snapshot for 8 February–8 March. London coordinates and `Europe/London` timezone handling are preserved. See [PRAYER_TIMES.md](PRAYER_TIMES.md) for the local mosque policy.
- Provisional Ramadan 1448 dates: expected first fast Monday 8 February 2027, with user-selectable 29- or 30-day views. The UI clearly asks users to follow their local moon-sighting authority and mosque.
- Live countdowns to the next prayer, Suhoor end and Iftar.
- Full Ramadan timetable generated from official AlAdhan calendar responses, with no hard-coded prayer times.
- Quran daily ayah and searchable reader from QuranEnc, including the original Arabic Quran, Rowwad Translation Center English translation v1.0.22 and the separately labelled Al-Yaseer in At-Tafseer Arabic tafsir v1.0.22.
- Daily hadith in English and Arabic from HadeethEnc, including explanation, authenticity grade and source attribution. Daily candidates are discovered from the official fasting search endpoint; no hand-authored ID list is used.
- Native searchable daily dhikr and dua library from HadeethEnc category 268, with Arabic/English records, explanations, grades and source attribution. The official Hisn al-Muslim PDFs are also available with language-aware page navigation and direct IslamHouse links; the app does not copy, rewrite or generate the book text because the official records expose PDFs rather than structured book entries.
- Bookmarks, Quran ayah reading progress, habit tracker and preferences stored locally on the device only.
- Web Share / clipboard sharing with source attribution.
- Optional local Suhoor, Iftar and Quran reminders using browser notifications, with an explicit limitation that a closed browser may pause them.
- Responsive PWA app shell with a service worker for offline access to the interface and locally cached content where available.
- Install prompt support where the browser exposes `beforeinstallprompt`; all core features remain available without registration.
- Verified-source timetable selection: calculated AlAdhan methods or the official East London Mosque / London Unified 2027 snapshot. Unverified mosque data is not displayed as official.
- Local `.ics` calendar export for Suhoor, Iftar and the prayers supplied by the selected source, with `Europe/London` timezone handling and no invented missing times.
- Review-before-send source issue reporting that opens the official IslamHouse email route only after user confirmation.
- Dedicated [mosque sharing page](sharing.html) with the existing print-ready poster, QR-linked social assets and copyable, non-endorsement community message.

## Architecture

Ramadan London is intentionally a static, client-side PWA with no application server, database or account system. `index.html` provides the accessible shell and metadata; `styles.css` contains the responsive emerald/cream/gold design system; `app.js` coordinates rendering and interaction; `logic.js` contains London timezone, calendar, countdown and progress rules; `api.js` contains documented provider URLs and cache-aware fetches; `sw.js` caches the app shell and successful content responses for practical offline use. Netlify serves the repository root with a restrictive CSP and HTTPS.

The app stores bookmarks, reading progress, language, theme and reminder preferences locally on the user's device. Umami is limited to aggregate pageviews and is not used for religious activity tracking.

## Run locally

The app is static, but use a local HTTP server so the module imports and service worker work correctly:

```bash
npm run check
npm test
npm run build
npm run content:validate
npm run serve
```

Open <http://localhost:4173>. Opening `index.html` directly still renders the page, but API calls, offline caching, notifications and PWA installation require HTTP(S).

## Deployment

The production deployment is [ramadanlondon.netlify.app](https://ramadanlondon.netlify.app/), backed by the Ramadan London Netlify site. Deploy the repository root to any static host such as Netlify, GitHub Pages, Cloudflare Pages or an object-storage website. No secrets or API keys are required by the three content integrations. See [DEPLOYMENT.md](DEPLOYMENT.md) for the release sequence and host settings.

## Content integrity

Religious text is never generated, paraphrased or invented by this app. Quran text and translations are rendered from QuranEnc responses; hadith text, explanation and grade are rendered from HadeethEnc responses; the dua reader points to the official IslamHouse Hisn al-Muslim attachment. See [CONTENT_ATTRIBUTION.md](CONTENT_ATTRIBUTION.md) for the exact attribution policy and reporting path.

Run `npm run content:validate` before each release. It checks the live Rowwad API metadata, the Al-Yaseer official edition page and sample API, HadeethEnc category 268 in both languages, and both IslamHouse book records and attachments. It records the actual versions and update metadata in `content-versions.json` and fails if a required field or attachment is missing. Any source error must be reported to `admin@islamhouse.com` before release.

## Release audit

The latest release gate passed with 20 automated tests, syntax checks, the production build, live official-content validation, the scheduled-monitor comparison and promotional-asset validation. Run:

```bash
npm run check
npm test
npm run build
npm run content:validate
npm run content:monitor
npm run growth:verify
```

The daily GitHub Action at `.github/workflows/content-monitor.yml` detects official version changes, missing fields, unavailable sources and monitored content fingerprints. It creates an owner-visible issue for review but never updates the baseline or deploys automatically.

Browser QA should then verify the rendered application at desktop and mobile widths, including offline mode, language direction, share actions, bookmarks, reader progress and the official PDF fallback.

## Public repository boundary

The public repository contains the application, public marketing assets, attribution policy and reproducible release checks. Internal outreach contact lists, outreach drafts and private analytics dashboard details are deliberately excluded from the public portfolio. The production Umami website ID appears in the public HTML because it is a non-secret browser tracker identifier; no dashboard credentials or API tokens are committed.

## Design and privacy notes

The visual system uses deep emerald, warm cream and restrained gold, with system fonts and no advertising or account requirement. Optional Umami analytics records aggregate page views only; it does not receive Quran, hadith, dua, prayer, bookmark, progress, reminder or preference data. Personal progress, bookmarks, language and theme preferences stay in local browser storage. API responses are cached locally for practical offline use; no personal data is sent to the content providers by this app.

## Original project

Source repository: <https://github.com/mubarak-jimoh/ramadan-london-2026>
