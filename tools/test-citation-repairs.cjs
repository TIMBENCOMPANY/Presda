const assert = require('node:assert/strict');
const { readRecords } = require('./translation-library.cjs');
const { getPublishedArticles } = require('../src/data/articles.ts');
const { validateArticleParity } = require('./translation-parity.cjs');
const repairs = require('./reviewed-citation-repairs.json');
const sources = getPublishedArticles();
let checked = 0;
let retired = 0;
for (const record of readRecords().additions.filter(record => record.status === 'published')) {
  const source = sources.find(source => record.englishPath === `/articles/${source.slug}/`);
  validateArticleParity(record, source);
  for (const repair of repairs.filter(repair => repair.slug === source.slug)) {
    // The IVF rewrite covers test results and counseling. The former genome
    // editing section and its National Academies citation were retired together.
    if (repair.slug === 'designer-babies-ivf-embryo-selection-genetics' &&
        repair.replacement === 'https://www.nationalacademies.org/publications/24623') {
      const expected = [
        'https://www.asrm.org/practice-guidance/ethics-opinions/use-of-preimplantation-genetic-testing-for-polygenic-disorders-pgt-p-an-ethics-committee-opinion-2026/',
        'https://www.asrm.org/practice-guidance/practice-committee-documents/the-use-of-preimplantation-genetic-testing-for-aneuploidy-a-committee-opinion-2024/',
        'https://www.asrm.org/practice-guidance/practice-committee-documents/indications-and-management-of-preimplantation-genetic-testing-for-monogenic-conditions-a-committee-opinion-2023/',
        'https://www.hfea.gov.uk/about-us/news-and-press-releases/2018/hfea-statement-into-daily-mail-investigation-about-sex-selection/',
        'https://www.asrm.org/practice-guidance/ethics-opinions/use-of-reproductive-technology-for-sex-selection-for-nonmedical-reasons-an-ethics-committee-opinion-2022/',
        'https://pubmed.ncbi.nlm.nih.gov/31761530/'
      ];
      assert.deepEqual(source.references.map(r => r.url), expected);
      assert.deepEqual(record.sources.map(r => r.url), expected);
      for (const url of [repair.original,repair.replacement]) {
        for (const body of [source.content,record.content]) assert.ok(!JSON.stringify(body).includes(url));
        const stale = structuredClone(record);
        stale.sources[1].url = url;
        assert.throws(() => validateArticleParity(stale, source), /reference list/);
      }
      retired++;
      continue;
    }
    // The December rewrite is confined to the Swiss case. Keep the historical
    // Dutch repair in the log and enforce its retirement in all four editions.
    if (repair.slug === 'sarco-capsule-assisted-dying-switzerland' &&
        repair.replacement === 'https://www.government.nl/themes/family-health-and-care/euthanasia') {
      const expected = [
        'https://findahelpline.com/',
        'https://ge.ch/grandconseil/data/texte/Q04015A.pdf#page=2',
        'https://www.shpol.ch/CMS/Webseite/Schaffhauser-Polizei-15817912-DE.html',
        'https://www.bj.admin.ch/en/the-various-forms-of-euthanasia'
      ];
      assert.deepEqual(source.references.map(r => r.url), expected);
      assert.deepEqual(record.sources.map(r => r.url), expected);
      const stale = structuredClone(record);
      stale.sources[1].url = repair.replacement;
      assert.throws(() => validateArticleParity(stale, source), /reference list/);
      retired++;
      continue;
    }
    const reference = record.sources.find(reference => reference.url === repair.replacement);
    assert.ok(reference, `${record.path}: reviewed replacement present`);
    const broken = structuredClone(record);
    broken.sources.find(reference => reference.url === repair.replacement).url = 'https://example.com/unrelated';
    assert.throws(() => validateArticleParity(broken, source), /reference list/);
    const original = structuredClone(record);
    original.sources.find(reference => reference.url === repair.replacement).url = repair.original;
    validateArticleParity(original, source);
    checked++;
  }
}
assert.equal(retired, 6);
console.log('PASS: IVF editions retain all six clinical and regulatory sources and exclude the retired editing reference');
assert.equal(checked + retired, repairs.length * 3);
console.log('PASS: Swiss-only rewrite excludes the retired Dutch reference in all editions');
console.log(`PASS: ${checked} localized citation repairs; original and reviewed URLs accepted, unrelated replacements rejected; published article parity`);
