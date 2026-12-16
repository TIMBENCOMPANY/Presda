const assert = require('node:assert/strict');
const { sourceBlocks, sourceFaqs } = require('./translation-library.cjs');
const citationRepairs = require('./reviewed-citation-repairs.json');
const invariantBlocks = require('./reviewed-invariant-blocks.json');
const supplementaryReferences = require('./reviewed-supplementary-references.json');
const links = text => [...text.matchAll(/\[[^\]]+\]\(((?:[^()]|\([^()]*\))+)\)/g)].map(match => match[1]);
const blockType = text => text.startsWith('### ') ? 'subheading' : text.startsWith('## ') ? 'heading' : text.startsWith('> ') ? 'quote' : 'paragraph';

function validateArticleParity(record, source) {
  const label = record.path;
  // Permit only individually reviewed, article-scoped repairs of broken source
  // URLs. Normalize both directions so the untouched English remains valid.
  const normalizeUrl = url => citationRepairs.find(repair => repair.slug === source.slug && repair.replacement === url)?.original ?? url;
  assert.equal(record.image.src, source.coverImage, `${label}: original image`);
  assert.notEqual(record.image.alt, source.coverAlt, `${label}: localized alt`);
  assert.equal(record.author, source.author, `${label}: author attribution`);
  assert.equal(record.category, source.category, `${label}: category`);
  assert.ok(record.excerpt?.trim(), `${label}: localized deck`);
  assert.equal(Boolean(record.quote), Boolean(source.quote), `${label}: quote presence`);
  const blocks = sourceBlocks(source);
  assert.equal(record.content.length, blocks.length, `${label}: paragraph/section parity`);
  blocks.forEach((block, index) => {
    const translated = record.content[index];
    assert.equal(translated.type, block.type, `${label} block ${index}: structure`);
    if (block.type === 'table') {
      assert.equal(translated.sourceMarker, block.sourceMarker, `${label}: source table identity`);
      assert.equal(translated.headings.length, block.headings.length, `${label}: table column parity`);
      assert.equal(translated.rows.length, block.rows.length, `${label}: table row parity`);
      assert.notEqual(translated.caption, block.caption, `${label}: localized table caption`);
      assert.notDeepEqual(translated.headings, block.headings, `${label}: localized table headings`);
      assert.notDeepEqual(translated.rows, block.rows, `${label}: localized table rows`);
      return;
    }
    // Exact article/block/sentence allowlist for intentionally edition-specific supplementary reading.
    // Existing citations and every unlisted edition/block retain the normal parity checks.
    let sourceCitationText = block.text;
    let translatedCitationText = translated.text;
    const supplementary = supplementaryReferences.find(entry => entry.slug === source.slug && entry.block === index);
    if (supplementary) {
      const sourceSuffix = supplementary.additions.en;
      const localizedSuffix = supplementary.additions[record.locale] ?? '';
      assert.ok(sourceSuffix && sourceCitationText.endsWith(sourceSuffix), label + ': exact approved English supplement');
      if (localizedSuffix) assert.ok(translatedCitationText.endsWith(localizedSuffix), label + ': exact approved localized supplement');
      sourceCitationText = sourceCitationText.slice(0, -sourceSuffix.length);
      if (localizedSuffix) translatedCitationText = translatedCitationText.slice(0, -localizedSuffix.length);
    }
    const reviewedInvariant = invariantBlocks.some(entry => entry.slug === source.slug && entry.locales.includes(record.locale) && entry.blocks[index] === block.text);
    if (!reviewedInvariant) assert.notEqual(translated.text, block.text, `${label} block ${index}: untranslated text`);
    assert.deepEqual(links(translatedCitationText).map(normalizeUrl), links(sourceCitationText).map(normalizeUrl), `${label} block ${index}: citation and internal URL parity`);
  });
  const references = source.references ?? (source.source?.url ? [source.source] : []);
  assert.deepEqual(record.sources?.map(item => normalizeUrl(item.url)) ?? [], references.map(item => normalizeUrl(item.url)), `${label}: reference list`);
  // Older reviewed records may omit generic template FAQs. New translations can
  // preserve them explicitly, using the exact visible English FAQ source.
  assert.equal(record.faq?.length ?? 0, sourceFaqs(source, Boolean(record.faq?.length)).length, `${label}: FAQ parity`);
  assert.ok(!/\u2014|&mdash;|&#8212;|&#x2014;/i.test(JSON.stringify(record)), `${label}: editorial punctuation`);
  const serialized = JSON.stringify(record);
  // TODO is also a normal Spanish word, including in uppercase headings.
  // Reject explicit editorial markers rather than legitimate sentences.
  assert.ok(!/"\s*TODO\s*"|\bTODO\s*[:\[]/.test(serialized) && !/\b(?:PLACEHOLDER|LOREM IPSUM)\b/i.test(serialized), `${label}: unfinished text`);
}
module.exports = { validateArticleParity, links, blockType };
