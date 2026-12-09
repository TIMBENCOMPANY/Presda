# Arabic article title typography

The established homepage family is the self-hosted Cairo variable font. The
carousel uses weight 800; smaller supporting cards use 700. All Arabic article
H1s now use Cairo 800, including every nested colored span. The old per-article
Tahoma H1 override is removed. Existing font sizes, line-height ratios, colors,
RTL alignment and hero fit behavior remain in place. Body typography and all
EN/FR/ES typography are unchanged.

An Arabic-only initial-render script fits the hero when embedded Cairo is ready,
before hydration. The client also fits in the layout phase. Both use the same
calculation in `articleHeroFit.ts`, with no copied sizing algorithm. Arabic does
not wait for unrelated fonts or defer the font-ready fit another animation
frame. Resize behavior stays unchanged; other languages keep their original
effect timing. `node tools/test-arabic-hero-fit.cjs` checks this boundary, the
serialized fitting function and cleanup.

The Arabic hero keeps its layout space while waiting for Cairo and the initial
fit, then becomes visible as one stable composition. A noscript CSS fallback
keeps it visible when JavaScript is disabled. No loading animation is added.

## Font delivery

Arabic documents receive critical font CSS containing the exact existing Cairo
WOFF2 assets. This avoids a separate network font request and a late fallback
swap. The critical faces block fallback painting during their brief local decode.
Font outlines, weight ranges, Unicode coverage and the existing SIL Open Font
License are unchanged. Arabic HTML carries the embedded font bytes; other
languages do not receive this payload. Body text still uses its existing font
family and weights, with the same Cairo assets available earlier.

`tools/prepare-arabic-critical-font.cjs` regenerates the checked-in font CSS from
`src/app/cairo-font.css` and `public/fonts/cairo/`. Both the build and predev
scripts run it. Do not hand-edit the generated JSON or replace the existing font
assets without their provenance and licensing review.

`node tools/test-arabic-article-title.cjs` checks Arabic-only scoping, the match
with the homepage display family, inherited span typography, absence of an
inline H1 family override and byte-identical embedded font assets. Release
verification separately compares body styles, content and metadata with the
previous version. Existing browser assertions now expect weight 800 for Arabic
article H1s.
