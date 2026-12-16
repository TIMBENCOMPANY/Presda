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
const { getPublishedArticles, getRelatedArticles } = require('../src/data/articles.ts')
const { ArticleLayout } = require('../src/components/ArticleLayout.tsx')
const { LocalizedPublication } = require('../src/components/LocalizedPublication.tsx')
const { publishedTranslations } = require('../src/lib/i18n/registry.ts')
const { getArticleFaqs, hasArticleSpecificFaqs, faqJsonLd } = require('../src/lib/articleSeo.ts')
const { translationFaqJsonLd } = require('../src/lib/i18n/metadata.ts')
const { translationArticle } = require('../src/lib/i18n/article-presentation.ts')
const { getArticleContentWithoutInlineFaq, withoutRepeatedBibliography } = require('../src/lib/articleSeo.ts')
const { articleEditorialSitemapImages } = require('../src/lib/articleEditorialImages.ts')
const variantsByOriginal = require('../src/data/editorialImageVariants.json')
const origin = 'https://presda.com'
function sourcePath(src) {
  if (!src || src.startsWith('data:')) return ''
  const u = new URL(src,origin)
  if (u.origin !== origin) return u.href
  return u.pathname==='/_next/image' ? u.searchParams.get('url') : u.pathname
}
function inspectFigures(html, slug, locale) {
  const expected = new Set(articleEditorialSitemapImages(slug,locale).map(sourcePath))
  const embedded = new Set()
  const figures = []
  for (const [block] of html.matchAll(/<figure\b[^>]*>[\s\S]*?<\/figure>/gi)) {
    const caption = unescapeText((block.match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/i)?.[1] || '').replace(/<[^>]*>/g,'')).trim()
    const credits = [...block.matchAll(/<a\b[^>]*>/gi)].map(([a])=>attr(a,'href')).filter(h=>/^https?:/.test(h))
    for (const [tag] of block.matchAll(/<img\b[^>]*>/gi)) {
      const src=sourcePath(attr(tag,'src'))
      const variants = [...new Set(attr(tag,'srcset').split(/,\s+/).map(s=>sourcePath(s.trim().split(/\s/)[0])).filter(Boolean))]
      for (const item of [src,...variants]) if (item) embedded.add(item)
      figures.push({src,variants,caption,credits,alt:attr(tag,'alt'),width:attr(tag,'width'),height:attr(tag,'height'),loading:attr(tag,'loading')})
    }
  }
  // The original can be represented by a WebP variant on the page.
  const unlisted = [...embedded].filter(s=>!expected.has(s))
  const unmatched = [...expected].filter(s=>!embedded.has(s) && !variantsByOriginal[s]?.some(v=>embedded.has(v.src)))
  if (unlisted.length || unmatched.length || figures.some(f=>!f.alt.trim() || !f.caption || !f.src || !Number(f.width) || !Number(f.height))) {
    console.error('Check figure markup and image sitemap', slug, locale, {unlisted,unmatched})
    process.exitCode=1
  }
  return {figures,unlisted,unmatched}
}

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
      const tree = record ? React.createElement(LocalizedPublication,{record}) : React.createElement(ArticleLayout,{article,relatedArticles:getRelatedArticles(article,5)})
      const html = renderToStaticMarkup(tree)
      const faq = record ? record.faq || [] : getArticleFaqs(article)
      const schema = record ? translationFaqJsonLd(record) :
        hasArticleSpecificFaqs(article) ? faqJsonLd(faq) : null
      const faqSection = html.match(/<section\b[^>]*aria-labelledby="article-faq"[^>]*>([\s\S]*?)<\/section>/)?.[1] || ''
      const displayed = (faqSection.match(/<details\b/g) || []).length
      assert.equal(displayed,faq.length,pathname+' visible FAQ count')
      if (schema) {
        assert.ok(displayed,pathname+' empty FAQ schema')
        assert.deepEqual(schema.mainEntity.map(q=>[q.name,q.acceptedAnswer.text]),
          faq.map(q=>[q.question,q.answer]),pathname+' FAQ data')
      }
      const h1 = (html.match(/<h1\b/g)||[]).length
      const images = [...html.matchAll(/<img\b[^>]+>/g)].map(m=>m[0])
      const alt = record?.image.alt || article.coverAlt
      const hero = images.find(x=>attr(x,'alt')===alt) || ''
      const header = html.split('</header>')[1]?.split('flow-root')[0] || ''
      const captions = [...header.matchAll(/<p\b[^>]*>(.*?)<\/p>/gs)].map(m=>unescapeText(m[1].replace(/<[^>]*>/g,''))).filter(Boolean)
      const links = [...new Set([...html.matchAll(/<a\b[^>]+>/g)].map(m=>attr(m[0],'href')).filter(Boolean))]
      assert.equal(captions.length,1,pathname+' expected one localized hero caption')
      const context = require('../src/data/editorialHeroContext.json')[article.coverImage]
      if (context?.slug === article.slug) {
        assert.deepEqual(captions,[context.captions[record?.locale||'en']],pathname+' cover context')
      } else assert(!header.includes('data-hero-context'),pathname+' unexpected caption')
      const edition = record ? translationArticle(record,article) : article
      const blocks = getArticleContentWithoutInlineFaq(edition)
      const duplicates = blocks.length - withoutRepeatedBibliography(edition,blocks).length
      if (duplicates) {
        for (const ref of edition.references) assert(links.includes(ref.url),pathname+' missing source '+ref.url)
      }
      assert.doesNotMatch(html,/\[\[[A-Z]+[0-9]+_[0-9]+\]\]/,pathname+' unresolved illustration marker')
      rows.push({slug:article.slug,locale:record?.locale||'en',pathname,h1,hero:attr(hero,'src'),
        priority:attr(hero,'fetchpriority'),loading:attr(hero,'loading'),width:attr(hero,'width'),height:attr(hero,'height'),
        missingAlt:images.filter(x=>!/\salt="/i.test(x)).length,captions,links,
        displayedFaqs:displayed,schemaFaqs:schema?.mainEntity.length || 0,duplicates,
        ...inspectFigures(html,article.slug,record?.locale||'en')})
      count++
      if (h1!==1 || !hero) {console.warn('Check title or lead image',pathname);process.exitCode=1}
    }
  }
  fs.writeFileSync(path.join(folder,'render-'+String(i/20+1).padStart(2,'0')+'.json'),JSON.stringify(rows))
}
console.log('Rendered',count,'editions')
