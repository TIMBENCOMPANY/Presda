// Render the same archive readers see before hydration and without a search filter.
process.env.NODE_ENV = 'production'
require('./register-typescript.cjs')
const assert = require('node:assert/strict')
const React = require('react')
const {renderToStaticMarkup} = require('react-dom/server')
const {getPublishedArticles} = require('../src/data/articles.ts')
const {ArticlesPageContent} = require('../src/components/ArticlesPageContent.tsx')
const {translationRoutes} = require('../src/lib/i18n/registry.ts')
const {languageDestination, normalizePath, locales} = require('../src/lib/i18n/routing.ts')
const articles = getPublishedArticles()
for (const locale of locales) {
  const expected = new Set(articles.map(({slug})=>languageDestination('/articles/'+slug+'/',locale,translationRoutes)))
  const html = renderToStaticMarkup(React.createElement(ArticlesPageContent,{locale}))
  const links = [...html.matchAll(/<a\b[^>]*\shref="([^"]+)"/gi)].map(m=>normalizePath(m[1]))
  const actual = new Set(links.filter(href=>/^\/(?:(?:ar|es|fr)\/)?articles\/[^/]+\/$/.test(href)))
  const missing = [...expected].filter(href=>!actual.has(href))
  const wrong = [...actual].filter(href=>!expected.has(href))
  assert.equal(expected.size,articles.length)
  assert.deepEqual(missing,[],locale+' archive missing '+missing.length+' articles, e.g. '+missing.slice(0,3).join(', '))
  assert.deepEqual(wrong,[],locale+' archive has unexpected article URLs')
  console.log(locale,actual.size,'distinct article links in the unfiltered server-rendered archive')
}
