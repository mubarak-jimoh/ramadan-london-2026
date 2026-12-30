# Deployment instructions

Ramadan London is a static site. The repository root is the publish directory; there is no server runtime, database or secret environment variable.

## Netlify

1. Create a new site from the repository. The included `netlify.toml` already sets the repository root as the publish directory.
2. Set the publish directory to the repository root if the dashboard asks for it.
3. Leave the build command empty, or use `npm run build` as a pre-publish check.
4. Enable HTTPS.
5. Create a draft/branch deploy first. With Netlify CLI and an authenticated site available, use `netlify deploy --dir=. --alias=ramadan-london-2027-preview` from this directory. Do not use `netlify deploy --prod` until the staging URL has been reviewed and the release has been explicitly approved.

## GitHub Pages / Cloudflare Pages

Use the repository root as the output directory. If a build command is required, run `npm run build`; it validates the static shell and content audit report but does not bundle or mutate the site.

## Pre-deploy commands

```bash
npm run content:validate
npm run check
npm test
npm run build
```

`npm run content:validate` needs network access and updates `content-versions.json`. Commit that generated metadata alongside the release so reviewers can see which QuranEnc version and source records were checked.

The scheduled `.github/workflows/content-monitor.yml` runs `npm run content:monitor` daily and on relevant changes. A failure is an alert, not a deployment: verify the official source and run `npm run content:validate` only after review. Do not use a content-monitor result to auto-publish religious content.

## Post-deploy smoke test

Open the HTTPS URL and verify the dashboard, calendar, `.ics` export, Quran reader, hadith search, issue-report review flow and official dua PDF. Toggle Arabic and dark mode, inspect the mobile layout, open the mosque sharing page, then reload once offline to confirm the app shell remains available. Do not call the deployment officially approved until the relevant moon-sighting authority has confirmed Ramadan dates.
