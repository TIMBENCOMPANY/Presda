const assert = require('node:assert/strict');
require('./register-typescript.cjs');
const { getPublishedArticles } = require('../src/data/articles.ts');
const { cultureArticleSlugs, curateCulture, cultureGuide } = require('../src/lib/cultureCuration.ts');
const { isEditorialMonetizationHeld, isReviewedManualPlacement, reviewedManualPlacements } = require('../src/lib/adPlacementPolicy.ts');
const { publishedTranslations } = require('../src/lib/i18n/registry.ts');
const articles = getPublishedArticles();
assert.equal(Object.keys(reviewedManualPlacements).length, 0, 'No placement may be activated by this content repair');
for (const locale of ['en', 'fr', 'ar', 'es']) {
  const prefix = locale === 'en' ? '' : locale + '/';
  const path = '/' + prefix + 'articles/peter-margaret-dolphin-experiment/';
  assert(isEditorialMonetizationHeld(path));
  assert(isEditorialMonetizationHeld(path.slice(0, -1)));
  assert(!isReviewedManualPlacement(path, 'history'));
  assert(!isEditorialMonetizationHeld('/' + prefix + 'articles/history-of-chess/'));
  assert.equal(cultureGuide[locale].sections.length, 3);
  for (const slug of cultureArticleSlugs) {
    assert(articles.some(a => a.slug === slug));
    if (locale !== 'en') assert(publishedTranslations.some(r => r.path === '/' + prefix + 'articles/' + slug + '/'));
  }
}
const curated = curateCulture(articles);
assert.equal(new Set([...curated.slides, ...curated.sideStories, ...curated.remaining].map(a => a.slug)).size, 9);
const dolphin = articles.find(a => a.slug === 'peter-margaret-dolphin-experiment');
assert(!/masturb|sexual|LSD|suicid|heartbreak/i.test([dolphin.title, ...dolphin.content, ...dolphin.faq.flatMap(f => [f.question, f.answer])].join(' ')), 'Neutral science history must not restore the retired explicit anecdotes');
const kit = articles.find(a => a.slug === 'jon-snow-backs-morocco');
assert(!/Google Trends|most.searched|searches (rose|surged)|search volume/i.test([...kit.content, ...kit.faq.flatMap(f => [f.question, f.answer])].join(' ')));
console.log('PASS: multilingual Culture inventory, neutral history, unsupported search claims removed, four-language monetization hold and empty ad allowlist');
