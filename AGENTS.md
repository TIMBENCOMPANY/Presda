# PRESDA editorial rule

NEVER use em dashes (Unicode U+2014) in PRESDA editorial content.

This applies to article titles, subtitles, excerpts, body copy, headings, captions,
cards, SEO titles, meta descriptions, FAQs and editorial source labels.

Use natural sentence structure and appropriate commas, periods, colons,
semicolons, parentheses or conjunctions. Review each sentence individually;
do not apply a blanket punctuation substitution. Do not alter quotations to
silently misrepresent a source: paraphrase with attribution when necessary.

Preserve URLs, citations, facts and meaning. This rule does not authorize changes
to code syntax or unrelated UI. Check new or edited editorial content for both
literal and encoded em dashes before publishing.

## Build cost

Batch related changes on feature branches. Run the normal production build and
the affected publishing tests locally before pushing. Use a release/* branch for
an intentional preview. A push to main publishes to production.

Vercel builds reuse content-addressed responsive and social images from the
Next.js build cache. A missing cache regenerates the same public assets.
Run `node --test tools/test-build-image-cache.cjs` when changing this behavior.
