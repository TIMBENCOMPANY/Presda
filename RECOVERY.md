# Publishing during recovery

The build compares published editions against config/recovery-baseline.json from 392efc1. Do not regenerate this file from an incoming batch. Keep automated imports in draft. The freeze and advertising lock apply to builds of this branch only. Check scheduling separately before any release.

## Each proposed revision

1. Assign a real editor. Record the reader question, new evidence or synthesis, material uncertainties and the specific claims checked against dated, accessible primary records. Keep quotes in context. Ask an appropriately qualified reviewer for health, legal or financial judgments. Pause high-risk copy until that happens.
2. Verify the original image file, usage licence and credit. Distinguish illustrations and reconstructions visibly at the point of use. Check the thumbnail, social crop and alt text in context. Never infer rights from a filename or credit alone.
3. Preserve publication dates and review history. Date substantive changes accurately. Confirm the title and summary match the body, local terminology, dates, figures, source descriptions, language links and reader value in all four editions. Check Arabic reading order, font and punctuation on an actual phone. Avoid filler FAQs.
4. Run node tools/prepare-translations.cjs and node tools/recovery-gate.cjs. Run node tools/editorial-quality-audit.cjs --slug SLUG --output .seo-cache/scope.json. Collect actual per-edition evidence keyed to the current hash using the recordedReview contract. Run node tools/editorial-quality-audit.cjs --slug SLUG --require-review --evidence PRIVATE_PATH. Keep private evidence outside public files. Automation alone cannot supply that evidence.
5. For public external citations run node tools/source-health.cjs urls.json results.jsonl with a JSON array of reviewed public HTTPS URLs. Use fresh output for a new run. Compare requested and completed URLs. Retry deferred hosts later. Check final document, authorship, date and support for each claim by hand. A status of 200 can be a challenge or an unrelated redirect.
6. Run npm run test:i18n, npm run test:headlines, npm run test:recovery, npm run lint and npm run build from a full checkout. Check rendered navigation and disclosure, sitemap, image associations, canonical and schema on the preview. Do not deploy from this checklist.

## After the freeze

Require a separate decision to resume publication. For new articles keep the baseline append-only, approve each new family after evidence checks and require the scoped audit against the merge base with --require-review. Retain all earlier path, image and provenance checks. Keep the advertising release independent. A changed file hash invalidates prior evidence for the changed content.
