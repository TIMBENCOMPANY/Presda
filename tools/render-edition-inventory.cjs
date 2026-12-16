// Local article component output, without Next page metadata or runtime hydration.
process.env.NODE_ENV = 'production'
const fs = require('node:fs')
const path = require('node:path')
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

const folder = process.argv[2]
assert(folder, 'Specify a local report folder')
fs.mkdirSync(folder, {recursive:true})
const all = getPublishedArticles().sort((a,b) => a.slug.localeCompare(b.slug,'en'))
const unescapeText = s => s.replaceAll('&#x27;',"'").replaceAll('&quot;','"').replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>')
const attr = (tag, name) => unescapeText(tag.match(new RegExp('\\s'+name+'="([^"]*)"','i'))?.[1] || '')
let count = 0
for (let i=0; i<all.length; i+=20) {
  const rows=[]
  for (const article of all.slice(i,i+20)) {
    const en = '/articles/'+article.slug+'/'
    const versions = publishedTranslations.filter(x=>x.englishPath===en)
    assert.equal(versions.length,3)
    for (const record of [null,...versions]) {
      pathname = record?.path || en
      const tree = record ? React.createElement(LocalizedPublication,{record}) : React.createElement(ArticleLayout,{article,relatedArticles:[]})
      const html = renderToStaticMarkup(tree)
      const h1 = (html.match(/<h1\b/g)||[]).length
      const images = [...html.matchAll(/<img\b[^>]+>/g)].map(m=>m[0])
      const alt = record?.image.alt || article.coverAlt
      const hero = images.find(x=>attr(x,'alt')===alt) || ''
      const header = html.split('</header>')[1]?.split('flow-root')[0] || ''
      const captions = [...header.matchAll(/<p\b[^>]*>(.*?)<\/p>/gs)].map(m=>unescapeText(m[1].replace(/<[^>]*>/g,''))).filter(Boolean)
      const links = [...new Set([...html.matchAll(/<a\b[^>]+>/g)].map(m=>attr(m[0],'href')).filter(Boolean))]
      rows.push({slug:article.slug,locale:record?.locale||'en',pathname,h1,hero:attr(hero,'src'),
        priority:attr(hero,'fetchpriority'),loading:attr(hero,'loading'),width:attr(hero,'width'),height:attr(hero,'height'),
        missingAlt:images.filter(x=>!/\salt="/i.test(x)).length,captions,links})
      count++
      if (h1!==1 || !hero) {console.warn('Check title or lead image',pathname);process.exitCode=1}
    }
  }
  fs.writeFileSync(path.join(folder,'render-'+String(i/20+1).padStart(2,'0')+'.json'),JSON.stringify(rows))
}
console.log('Rendered',count,'editions')
