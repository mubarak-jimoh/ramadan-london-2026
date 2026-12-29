# Privacy-friendly analytics

## Active setup

Ramadan London uses Umami Cloud Hobby for aggregate, privacy-friendly pageview reporting.

- Plan: Hobby, free (`$0/month`); no payment details, paid trial or automatic upgrade.
- Website: `Ramadan London`
- Production domain: `ramadan-london-2027.netlify.app`
- Website ID: `9ca52344-152b-4709-a562-f41ecce68d0b`
- Dashboard: <https://cloud.umami.is/analytics/eu/websites/9ca52344-152b-4709-a562-f41ecce68d0b>
- Tracker: `https://cloud.umami.is/script.js`

The Umami dashboard must remain private to the project owner's account. The public site only contains the website ID required for collection; it does not contain dashboard credentials or an API token.

## Privacy boundary

The integration is intentionally pageview-only. It does not add custom events and does not send Quran reading history, bookmarks, prayer preferences, reminder settings, content IDs, query text, personal identifiers or religious activity. Search and URL hash values are excluded from pageview collection. Personal progress, bookmarks, language, theme and reminder preferences remain in local browser storage.

The tracker is scoped to the production hostname so local development and unrelated domains are not recorded. Umami's own service terms and current plan limits remain the source of truth; recheck them before each release. If the free plan reaches its monthly event limit, collection may pause until the next cycle. Do not upgrade or add payment details without explicit owner approval.

## Release verification

Before each release:

1. Confirm the site still uses the free Hobby plan and the dashboard is private.
2. Run `npm run check`, `npm test`, `npm run build` and `npm run content:validate`.
3. Verify the generated HTML contains the real website ID and no placeholder ID.
4. Verify the deployed CSP permits only the documented Umami script and collection hosts.
5. Open the production URL once, then confirm a pageview appears in the private dashboard. Do not report fabricated counts.
6. Check browser errors and confirm no custom religious-activity events are present.

Official references:

- <https://umami.is/pricing>
- <https://docs.umami.is/docs/tracker-configuration>
- <https://docs.umami.is/docs/collect-data>
