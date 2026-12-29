# Privacy-friendly analytics setup

## Recommendation: Umami Cloud Hobby

The recommended provider is Umami Cloud Hobby. Its current published free plan is `$0/month`, one website, up to 100,000 events per month and six months of retention. Umami states that it does not use cookies, does not collect personal data and does not track users across websites. The dashboard includes pageviews, visits/estimated unique visitors, referrers, device/browser breakdowns and growth over time.

This is suitable for Ramadan London because the website is a single static site with no accounts. The implementation must use pageviews only. It must not send Quran reading history, bookmarks, prayer preferences, reminder settings, content IDs, query text, personal identifiers or custom religious-activity events.

## Safe setup checklist

1. Create a free Umami Cloud Hobby account at <https://cloud.umami.is/signup> using the project owner's email. Do not select Pro or Business and do not enter payment details.
2. Add one website with the production hostname `ramadanlondon.netlify.app`.
3. Copy the generated website ID and tracking code from the website settings.
4. Add the single tracking script to `index.html` with `data-domains="ramadanlondon.netlify.app,ramadan-london-2027.netlify.app"` so development and redirect traffic are not mixed accidentally. Keep `data-auto-track` enabled and do not add custom events.
5. Update the production CSP `script-src` and `connect-src` only for the exact Umami host shown in the generated code, then deploy a staging copy and verify one pageview in the private dashboard.
6. Set a dashboard password and keep the dashboard URL private. Do not publish a public share link.
7. Confirm the free-plan event counter before any promotion. Umami says Hobby collection pauses at the limit rather than automatically billing or upgrading.

## Ready-to-paste tracker shape

Replace `YOUR_WEBSITE_ID` only after the owner's account has created the site. This snippet is intentionally not installed in production yet because a made-up ID would silently lose analytics and a third-party account cannot be created safely without the owner's approval.

```html
<script defer
  src="https://cloud.umami.is/script.js"
  data-website-id="YOUR_WEBSITE_ID"
  data-domains="ramadanlondon.netlify.app,ramadan-london-2027.netlify.app"></script>
```

## Why not Netlify Analytics, Plausible or Google Analytics?

- Netlify Analytics is not part of the free static hosting plan.
- Plausible's hosted product is a trial/paid product, so it conflicts with the no-spend requirement.
- Google Analytics is not the best fit for this project's privacy boundary and would require a more invasive configuration.

## Release validation

- Open the production site in a private browser window and confirm the Umami script loads without console errors.
- Confirm the dashboard records a pageview but no custom events.
- Confirm `localStorage` contains no analytics identifier and that no analytics cookie is set.
- Confirm no URL query, hash, Quran text, hadith text, dua text or user preference is sent in analytics requests.
- Confirm the dashboard shows only aggregate traffic, referrers and device categories.
- Recheck the published free-plan limits before each release; do not upgrade automatically.

## Current status

Research and the production-safe integration specification are complete. Actual dashboard access is approval-gated because it requires creating a third-party account and receiving/entering a site ID. No analytics script has been inserted into the live website, so existing users remain unaffected and no fabricated counts are shown.
