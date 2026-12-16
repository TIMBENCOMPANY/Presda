// Exercise actual SSR links, as well as the translation checker. A working
// bibliography link alone must not mask a truncated link in article copy.
require('./register-typescript.cjs')
const assert = require('node:assert/strict')
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')
const Module = require('module')
const original = Module._load
let pathname = '/'
Module._load = function (name, parent, main) {
  if (name === 'next/navigation') return { usePathname: () => pathname, useSelectedLayoutSegments: () => [], useRouter: () => ({ push() {} }) }
  return original.call(this, name, parent, main)
}
require.extensions['.css'] = () => {}
const { getPublishedArticles } = require('../src/data/articles.ts')
const { ArticleLayout } = require('../src/components/ArticleLayout.tsx')
const { LocalizedPublication } = require('../src/components/LocalizedPublication.tsx')
const { publishedTranslations } = require('../src/lib/i18n/registry.ts')
const { links } = require('./translation-parity.cjs')
const examples = [
  ['robotaxi-revolution-tesla-waymo-zoox-baidu-2026', 'https://waymo.com/blog/2026/09/ride-in-las-vegas/', 'https://blog.waymo.com/blog/2026/09/ride-in-las-vegas/'],
  ['minoans-bronze-age-crete-palaces-rulers-linear-a', 'https://www.heraklion.gr/knossos/', 'https://www.heraklion.gr/en/ourplace/knossos/knossos.html'],
  ['alzheimers-disease-brain-memory-loss', 'https://doi.org/10.1016/S0140-6736(24)01296-0'],
  ['giordano-bruno-philosopher-heresy', 'https://www.treccani.it/enciclopedia/giordano-bruno_(Dizionario-Biografico)/']
]
for (const [slug, url, obsolete] of examples) {
  const article = getPublishedArticles().find(x => x.slug === slug)
  const englishPath = '/articles/' + slug + '/'
  assert.deepEqual(links('[source](' + url + '). [another](/about/)'), [url, '/about/'])
  const variants = publishedTranslations.filter(x => x.englishPath === englishPath)
  assert.equal(variants.length, 3)
  for (const record of [null, ...variants]) {
    pathname = record?.path || englishPath
    const tree = record ? React.createElement(LocalizedPublication, { record }) : React.createElement(ArticleLayout, { article, relatedArticles: [] })
    const html = renderToStaticMarkup(tree)
    const invalid = obsolete || url.split(')')[0]
    assert.ok(!html.includes('href="' + invalid + '"'), pathname + ' obsolete or truncated URL')
    assert.ok(html.includes('href="' + url + '"'), pathname + ' missing URL')
  }
}
console.log('PASS: no obsolete graphic citations or truncated references across 16 editions')
