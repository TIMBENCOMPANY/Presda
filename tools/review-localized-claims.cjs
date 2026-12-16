// Automated comparison only. Differences are prompts for an editor, never
// evidence of mistranslation. No updates to the review or publication fields.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const crypto = require('node:crypto')
const { sourceBlocks, sourceFaqs } = require('./translation-library.cjs')
const { validateArticleParity } = require('./translation-parity.cjs')
const { getPublishedArticles } = require('../src/data/articles.ts')
const { publishedTranslations } = require('../src/lib/i18n/registry.ts')
// Exclude citations since their localized descriptions often carry different
// publication details. Keep internal link text in the sentence being compared.
const plain = s => String(s ?? '').replace(/\[([^\]]*)\]\(((?:[^()]|\([^()]*\))+)\)/g, (_, label, href) =>
  href.startsWith('/') ? label : ' ')
  .replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 1632))
  .replace(/[\u06f0-\u06f9]/g, d => String(d.charCodeAt(0) - 1776))
  .replace(/٫/g, '.').replace(/٪/g, '%').replace(/[\u200e\u200f\u061c]/g, '')
function values(s, includeLabels = false) {
  const input = includeLabels ? String(s ?? '').replace(/\[([^\]]*)\]\(((?:[^()]|\([^()]*\))+)\)/g, '$1') : s
  const text = plain(input).replace(/(\d)\s*(?:per\s?cent|pour cent|por ciento|(?:في\s+|ب)الم(?:ئ|ائ)ة)(?![\p{L}])/giu, '$1%')
  // Compare consecutive season endpoints. Preserve ambiguous month forms
  // (2005-06) unless the typographic range mark makes the interval explicit.
  const ranges = text.replace(/(?<![\d.,])((?:1[5-9]|20)\d{2})([–/-])(\d\d)(?!\d|[/-]\d|[.,]\d|%)/g,
    (match, start, separator, end) => {
      const next = Number(start) + 1
      if (next % 100 !== Number(end) || (separator !== '–' && Number(end) >= 1 && Number(end) <= 12)) return match
      return start + '–' + next
    })
  const years = [...ranges.matchAll(/(?<![\d.,])(?:1[5-9]|20)\d{2}(?!\d)/g)].map(m => m[0])
  const percentages = [...text.matchAll(/(?<![\d.,])\d+(?:[.,]\d+)?(?=\s*%)/g)]
    .map(m => String(Number(m[0].replace(',', '.'))))
  return { years, percentages }
}
function evaluate(en, translation, locale, field, flags) {
  const left = values(en), right = values(translation)
  for (const unit of Object.keys(left)) {
    const a = [...new Set(left[unit])].sort(), b = [...new Set(right[unit])].sort()
    if (a.join() !== b.join()) {
      // A translator may place the date inside the clickable citation.
      // Retain the signal: a citation date may differ from an event date.
      const visibleEn = values(en,true)[unit], visibleLocal = values(translation,true)[unit]
      const alsoVisible = a.every(v=>visibleLocal.includes(v)) && b.every(v=>visibleEn.includes(v))
      flags.push({field, kind:unit, en:a, local:b, alsoVisible})
    }
  }
  const copy = plain(translation)
  if (copy.trim().length >= 55 && copy === plain(en)) flags.push({field, kind:'identical text'})
  if (locale === 'ar' && (copy.match(/[A-Za-z]/g) || []).length > 65 && !/\p{Script=Arabic}/u.test(copy))
    flags.push({field, kind:'no Arabic script'})
  if (locale !== 'ar' && /[\u0621-\u064a]{2,}\s+[\u0621-\u064a]{2,}/u.test(copy))
    flags.push({field, kind:'check Arabic quotation or language leakage'})
}
function run(out) {
  const articles = getPublishedArticles().sort((a,b) => a.slug.localeCompare(b.slug, 'en'))
  const records = publishedTranslations.filter(x => x.kind === 'article')
  assert.equal(records.length, articles.length * 3)
  if (out) fs.mkdirSync(out, {recursive:true})
  let count = 0, flagged = 0
  for (let i = 0; i < articles.length; i += 20) {
    const batch = []
    for (const article of articles.slice(i, i+20)) {
      const items = records.filter(x => x.englishPath === '/articles/'+article.slug+'/')
      assert.deepEqual(items.map(x => x.locale).sort(), ['ar','es','fr'])
      const blocks = sourceBlocks(article)
      for (const r of items) {
        validateArticleParity(r, article)
        const flags = []
        for (const [field,left,right] of [['title',article.title,r.title],['seoTitle',article.seoTitle,r.seoTitle],
          ['description',article.metaDescription,r.description],['excerpt',article.excerpt,r.excerpt],['image',article.coverAlt,r.image.alt]]) {
          if (!right?.trim()) flags.push({field,kind:'missing value'})
          evaluate(left,right,r.locale,field,flags)
        }
        blocks.forEach((b,j) => {
          const t = r.content[j]
          if (b.type === 'table') {
            evaluate(b.caption,t.caption,r.locale,'table '+j,flags)
            b.rows.forEach((row,k)=>row.forEach((v,c)=>evaluate(v,t.rows[k]?.[c],r.locale,'cell '+[j,k,c].join('/'),flags)))
          } else evaluate(b.text,t.text,r.locale,'block '+j,flags)
        })
        const faq = sourceFaqs(article,Boolean(r.faq?.length))
        ;(r.faq || []).forEach((f,k) => {
          for (const field of ['question','answer']) evaluate(faq[k]?.[field],f[field],r.locale,'faq '+k+' '+field,flags)
        })
        const labels = (r.sources || []).map(x=>x.label)
        if (labels.some(x=>!x?.trim()) || labels.length!==new Set(labels).size)
          flags.push({field:'references',kind:'empty or repeated reference label'})
        const generic = labels.filter(x=>/^(?:(?:source|fuente|المصدر)\s*[:·]\s*)?(?:https?:\/\/)?[a-z0-9.-]+\.[a-z]{2,}\/?$/i.test(x.trim())).length
        const hash = crypto.createHash('sha256').update(JSON.stringify([article,r])).digest('hex')
        batch.push({slug:article.slug,path:r.path,locale:r.locale,hash,reviewer:r.review?.reviewer,
          checkedBlocks:blocks.length,checkedSources:labels.length,generic,flags})
        count++
        if (flags.length) flagged++
      }
    }
    if (out) fs.writeFileSync(path.join(out,'language-'+String(i/20+1).padStart(2,'0')+'.json'),
      JSON.stringify({scope:'Automated parity, script, year and percentage checks. Editorial review open.',batch},null,2))
  }
  console.log({families:articles.length,count,flagged})
}
if (require.main === module) run(process.argv[2])
module.exports = { values, evaluate }

