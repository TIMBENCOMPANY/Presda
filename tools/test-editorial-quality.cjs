'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const cp = require('node:child_process');
const { auditEditions, contentHash, literalArticleObjects, parseArgs, recordedReview } = require('./editorial-quality-audit.cjs');

function edition(overrides = {}) {
  return { slug: 'example-history', url: 'https://presda.com/articles/example-history/', locale: 'en', title: 'An example history',
    author: 'PRESDA Editorial', paragraphs: ['A useful introduction with a [primary source](https://example.org/source).'],
    references: ['https://example.org/source'], image: '/articles/example.jpg', alt: 'An editorial illustration', rights: {}, faq: [], ...overrides };
}
const base = edition();
const audit = auditEditions([base]);
assert.equal(audit.summary.deterministicErrors, 0);
assert.equal(audit.summary.editionsRequiringReview, 1, 'Source links do not certify facts, originality or rights.');
assert.equal(audit.editions[0].checks.facts, 'not_established');
assert.equal(contentHash(base), contentHash({ ...base, translationReview: { reviewer: 'Changed internal label' } }), 'Changing a label does not create a content review.');
assert.notEqual(contentHash(base), contentHash(edition({ paragraphs: ['A changed factual statement.'] })));
for (const [field,value] of Object.entries({description:'Updated', date:'2026-01-02', imageNote:'historical',
  blocks:[{type:'table',rows:[['Revenue','20']]}], citations:[['Study','https://example.org/source']]})) {
  const next = edition({presentation:{[field]:value}});
  assert.notEqual(contentHash(base),contentHash(next),field);
  assert.equal(auditEditions([next]).editions[0].legacyContentHash,contentHash(base));
  assert.ok(auditEditions([next], {editions:{[base.url]:{contentHash:contentHash(base)}}})
    .editions[0].reviewRequired.some(x=>x.code==='STALE_REVIEW_RECORD'));
}
assert.notEqual(contentHash(base), contentHash(edition({ rights: { license: 'https://example.org/new-license' } })), 'Changed licensing metadata invalidates the previous review hash.');
assert.notEqual(contentHash(base), contentHash(edition({ creator: { '@type': 'Person', name: 'Synthetic test creator' } })), 'Changed creator metadata invalidates the previous review hash.');
assert.equal(recordedReview({ kind: 'human', reviewer: 'Codex native localization review', reviewedAt: '2026-12-10', evidence: ['https://example.org/source'] }), false);

const human = { kind: 'human', reviewer: 'Test reviewer, synthetic fixture only', reviewedAt: '2026-12-10', evidence: ['https://example.org/review-record'] };
const evidence = { editions: { [base.url]: { contentHash: contentHash(base), checks: Object.fromEntries(['facts', 'sourceTraceability', 'originality', 'imageRights'].map(x => [x, human])) } } };
assert.equal(auditEditions([base], evidence).summary.editionsRequiringReview, 0, 'A recorded attestation is distinguishable from an absent one, not certified true.');
assert(auditEditions([edition({ title: 'A revised title' })], evidence).editions[0].reviewRequired.some(x => x.code === 'STALE_REVIEW_RECORD'));
assert(auditEditions([edition({ rights: { license: 'https://example.org/new-license' } })], evidence).editions[0].reviewRequired.some(x => x.code === 'STALE_REVIEW_RECORD'), 'A prior image-rights attestation cannot survive a licensing change.');
assert(auditEditions([edition({ creator: { '@type': 'Person', name: 'Synthetic test creator' } })], evidence).editions[0].reviewRequired.some(x => x.code === 'STALE_REVIEW_RECORD'), 'A prior image-rights attestation cannot survive a creator change.');
const forged = structuredClone(evidence); forged.editions[base.url].checks.facts.reviewer = 'Codex';
assert(auditEditions([base], forged).editions[0].errors.some(x => x.code === 'AUTOMATED_REVIEW_MISLABELED'));
const invalid = auditEditions([edition({ references: ['javascript:alert(1)'], rights: { license: 'not-a-license-url' } })]);
assert(invalid.editions[0].errors.some(x => x.code === 'SOURCE_URL_INVALID'));
assert(invalid.editions[0].errors.some(x => x.code === 'IMAGE_RIGHTS_URL_INVALID'));
assert.equal(auditEditions([edition({ rights: {} })]).summary.deterministicErrors, 0, 'Optional license metadata may correctly remain absent.');
assert.equal(auditEditions([edition({ references: ['/articles/related-history/'] })]).summary.deterministicErrors, 0, 'Valid internal related-reading references are not malformed external sources.');
assert.equal(recordedReview({ ...human, reviewedAt: '2026-02-30' }), false);
assert.equal(recordedReview({ ...human, reviewer: 'PRESDA Editorial' }), false, 'An organizational byline alone is not a named human reviewer.');

const medical = edition({ slug: 'adhd-adult-treatment', title: 'ADHD treatment' });
const medRecord = structuredClone(evidence); medRecord.editions[base.url].contentHash = contentHash(medical); medRecord.editions[base.url].checks.medical = human;
assert(auditEditions([medical], medRecord).editions[0].reviewRequired.some(x => x.code === 'MEDICAL_CREDENTIALS_NOT_RECORDED'));
const translated = edition({ locale: 'fr', translationReview: { reviewer: 'Codex native localization and source review' } });
assert.equal(auditEditions([translated], evidence).editions[0].checks.translation, 'not_established');
assert(auditEditions([edition({ paragraphs: ['Text without inline links.'] })]).editions[0].reviewRequired.some(x => x.code === 'CLAIM_SOURCE_MAPPING_REVIEW'));

const passage = Array.from({ length: 35 }, (_, i) => 'word' + i).join(' ');
const matches = [1, 2, 3].map(i => edition({ slug: 'example-' + i, url: `https://presda.com/articles/example-${i}/`, paragraphs: [passage] }));
assert.equal(auditEditions(matches).summary.repeatedPassages, 1);
assert.equal(auditEditions(matches.slice(0, 2)).summary.repeatedPassages, 0);
assert.equal(auditEditions([matches[0], { ...matches[1], locale: 'fr' }, { ...matches[2], locale: 'es' }]).summary.repeatedPassages, 0);
assert.equal(auditEditions([edition({ paragraphs: [passage, passage, passage] })]).summary.repeatedPassages, 0, 'Within-article repetition is not cross-article duplication.');
assert.equal(literalArticleObjects('const a = [{slug: "one", title: "First"}, {"slug": "two", content: []}]').size, 2);
assert.deepEqual(literalArticleObjects('const a = {slug: "one",\r\ncontent: []}'), literalArticleObjects('const a = {slug: "one",\ncontent: []}'), 'Windows checkout line endings do not expand the changed-article scope.');
assert.throws(() => parseArgs(['--require-review']), /needs --base or --slug/);
assert.throws(() => parseArgs(['--base']), /Missing value/);
assert.throws(() => parseArgs(['--unknown']), /Unknown option/);
assert.deepEqual(parseArgs(['--slug', 'one', '--require-review']).slugs, ['one']);
assert.deepEqual(auditEditions([base]), auditEditions([base]), 'Offline report is deterministic and contains no artificial current date.');
// Render the actual source component, rather than only checking label constants.
// The fixture is in memory and is never added to the article registry.
require('./register-typescript.cjs');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { SourceBox } = require('../src/components/SourceBox.tsx');
const emptySourceArticle = { id: 'editorial-test-only', slug: 'editorial-test-only', title: 'Synthetic test article',
  excerpt: 'Synthetic source-display regression fixture.', author: 'PRESDA Editorial', category: 'History',
  date: '2026-01-01', status: 'published', content: [], coverImage: '/articles/test-only.jpg', coverAlt: 'Test fixture', tags: [] };
const emptyLabels = {
  en: 'No source references are listed for this article.',
  fr: 'Aucune référence n’est indiquée pour cet article.',
  ar: 'لا توجد مراجع مدرجة لهذا المقال.',
  es: 'No se indican fuentes de referencia para este artículo.'
};
const unsupportedReportingClaims = ['Original PRESDA reporting', 'Reportages originaux', 'تقارير أصلية', 'Información original'];
for (const [locale, label] of Object.entries(emptyLabels)) {
  const emptyHtml = renderToStaticMarkup(React.createElement(SourceBox, { article: emptySourceArticle, locale }));
  assert(emptyHtml.includes(label), locale + ': empty sources must render the truthful localized label.');
  assert(unsupportedReportingClaims.every(claim => !emptyHtml.includes(claim)), locale + ': no unsupported original-reporting assertion.');
  const sourcedHtml = renderToStaticMarkup(React.createElement(SourceBox, {
    article: { ...emptySourceArticle, references: [{ name: 'Synthetic primary source', url: 'https://example.org/test-source' }] }, locale
  }));
  assert(sourcedHtml.includes('href="https://example.org/test-source"') && sourcedHtml.includes('Synthetic primary source'), locale + ': actual source link must render.');
  assert(!sourcedHtml.includes(label), locale + ': sourced articles must omit the empty-source fallback.');
}
// Exercise the actual CLI on real registry data, writing only to a new temporary
// directory. No fake review attestations or source files are persisted.
const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'presda-editorial-output-'));
try {
  const nested = path.join(tempRoot, 'fresh-cache', 'nested', 'editorial-quality.json');
  assert.equal(fs.existsSync(path.dirname(nested)), false);
  const cli = cp.spawnSync(process.execPath, [path.join(__dirname, 'editorial-quality-audit.cjs'), '--slug', 'leopardus-tilcayo-new-wild-cat-species', '--output', nested], { encoding: 'utf8' });
  assert.equal(cli.status, 0, cli.stderr);
  const emitted = JSON.parse(fs.readFileSync(nested, 'utf8'));
  assert.equal(emitted.summary.editions, 4);
  assert.equal(emitted.summary.deterministicErrors, 0);
  assert(emitted.editions.every(x => x.checks.imageRights === 'not_established'), 'An integration report cannot manufacture review attestations.');
} finally {
  const resolved = path.resolve(tempRoot), prefix = path.resolve(os.tmpdir()) + path.sep;
  assert(resolved.startsWith(prefix) && path.basename(resolved).startsWith('presda-editorial-output-'));
  fs.rmSync(resolved, { recursive: true, force: true });
}
console.log('PASS: editorial evidence gaps, stale-review hashes, automated-review rejection, source/rights URL checks, medical/translation review limits, internal originality boundaries, scoped gate safety and four-language SourceBox rendering');
