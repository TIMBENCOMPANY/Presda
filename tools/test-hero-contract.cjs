// Run before every build. Editorial batches must reuse the bounded hero frame.
const fs = require('fs');
const assert = require('assert/strict');
const postcss = require('postcss');
const css = fs.readFileSync('src/app/globals.css', 'utf8');
const layout = fs.readFileSync('src/components/ArticleLayout.tsx', 'utf8');
// The first child is now the heading, not the former category link.
postcss.parse(css).walkRules(rule => {
  if (!rule.selector.includes('[data-article-locale="ar"]') ||
      !rule.selector.includes('.article-hero--universe')) return;
  if (/\.article-hero-(?:content\s*>\s*div:first-child|heading|title)\s*$/.test(rule.selector)) {
    rule.walkDecls('direction', d => assert.notEqual(d.value, 'ltr', 'Keep the Arabic Universe heading RTL'));
  }
});
assert.match(layout, /<h2 className="[^"]*\[overflow-wrap:anywhere\][^"]*" id=\{articleSectionId\(index\)\}/,
  'Allow an oversized section heading to wrap within narrow article columns');
const contract = css.slice(css.indexOf('/* Shared desktop contract'));
assert(contract.startsWith('/* Shared desktop contract'), 'Shared hero contract must exist');
const rules = postcss.parse(contract);
const properties = selector => {
  const result = {};
  rules.walkRules(selector, rule => rule.walkDecls(d => { result[d.prop] = d.value; }));
  return result;
};
const frame = properties('.article-hero');
assert.equal(frame.height, 'var(--hero-frame-height)');
assert(frame['--hero-frame-height'].includes('--hero-viewport-height'), 'Bruno frame must remain viewport-capped');
const bounded = properties('.article-hero.article-hero--full-image');
assert.equal(bounded['max-height'], 'var(--hero-frame-height)');
assert.equal(bounded['aspect-ratio'], 'var(--hero-image-ratio)');
const image = properties('.article-hero.article-hero--full-image .article-hero-image');
assert.equal(image.width, '100%');
assert.equal(image.height, '100%');
assert.equal(image['object-fit'], 'cover');
assert.equal(image.transform, 'none');
// An explicit, reusable option preserves full-length subjects without changing defaults.
const natural = properties('.article-hero[data-preserve-aspect="true"]');
assert.equal(natural.height, 'auto');
assert.equal(natural['aspect-ratio'], 'var(--hero-image-ratio)');
assert.equal(natural['max-height'], 'none');
const naturalImage = properties('.article-hero[data-preserve-aspect="true"] .article-hero-image');
assert.equal(naturalImage['object-fit'], 'contain');
assert.equal(naturalImage.transform, 'none');
assert.equal(properties('.article-hero[data-preserve-aspect="true"] .article-hero-content')['max-height'], 'var(--hero-frame-height)', 'Full compositions retain Bruno’s visible text area');
assert(layout.includes('data-preserve-aspect={article.heroPreserveAspect || undefined}'));
// Catch a new batch-specific sizing escape hatch, including appended CSS.
rules.walkRules(rule => {
  assert(!/article-hero--(?!full-image\b)[\w-]+/.test(rule.selector),
    'Use the shared bounded hero contract instead of a batch sizing override: ' + rule.selector);
});
const header = layout.match(/<header\s[\s\S]*?>/)[0];
assert(!header.includes('--uncropped'), 'Uncapped batch heroes must not return');
assert(header.includes('worldBusinessNov02HeroCaptions) ? " article-hero--full-image"'),
  'The latest four articles must reuse the shared frame');
console.log('PASS: bounded Bruno hero contract, no batch sizing overrides');
