# Publishing eligibility checks

`npm run build` automatically validates every published EN/FR/AR/ES edition after static generation. The gates cover route artifacts, exact canonical hosts, reciprocal language alternates, sitemap entries, Article/image associations, breadcrumb and FAQ schema, metadata, H1, robots, local images and width descriptors, broken internal destinations and incoming links in each edition's language. A failed gate prevents a successful build. Eligibility does not prove Google indexing.

For each publishing/recovery batch, build once, start the production server locally, then run:

```powershell
node tools/test-responsive-image.cjs
node tools/test-publishing-validator.cjs
node tools/test-publishing-http.mjs
$env:BASE_URL = 'http://localhost:3133'
node tools/validate-article-publishing.mjs
```

The HTTP gate defaults to local port 3133 and checks every edition plus robots and sitemap with four workers. It rejects remote targets. The detailed validator accepts a local/preview BASE_URL, follows bounded internal redirects and caches only status/location, not article bodies. It refuses PRESDA production and has a configurable request ceiling. Use offline build checks and small representative samples for production to avoid unnecessary Vercel usage.

The negative-fixture test temporarily changes generated HTML only, verifies that a wrong canonical host and broken article link fail, restores the original bytes in `finally`, then reruns the complete gate. Run it after the build and sequentially, never during a build or another rendered-HTML validator.

Do not change original images, routes, publication dates or rights metadata to make tests pass. Never fabricate licensing fields. Browser verification should include desktop/mobile heroes and cards, load/error callbacks, EN/FR/AR/ES, Arabic RTL and the actual image links. Preserve existing blur/lifecycle behavior when adding image features.
