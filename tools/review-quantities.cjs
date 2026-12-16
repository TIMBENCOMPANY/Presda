// Candidate differences only. Locale conventions, rounding and numbers written
// in words require a source comparison. Never promote this to human approval.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
function numbers(value, locale) {
  const text = String(value ?? '')
    .replace(/\[([^\]]*)\]\(((?:[^()]|\([^()]*\))+)\)/g, (_,label,url) => url.startsWith('/') ? label : ' ')
    .replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776))
    .replace(/٫/g,'.').replace(/٬/g,',').replace(/[\u200e\u200f\u061c]/g,'')
    .replace(/(?<=\d)[ \u00a0\u202f](?=\d{3}(?!\d))/g,'')
  const found = []
  for (let [,raw] of text.matchAll(/(\d{1,3}(?:[,.]\d{3})+(?:[,.]\d+)?(?!\d)|\d+(?:[,.]\d+)?)/g)) {
    const group = locale==='es' ? '.' : locale==='fr' ? '' : ','
    if (group && raw.includes(group)) {
      const parts=raw.split(group)
      if (parts[0]!=='0' && parts.slice(1).every(v=>/^\d{3}(?:[.,]\d+)?$/.test(v))) raw=parts.join('')
    }
    const value = Number(raw.replace(',','.'))
    if(Number.isFinite(value))found.push(value)
  }
  return found
}
// Compare quantities with explicit units separately. For example, Spanish
// "billón" and English "billion" use different scales. Keep raw flags too.
const factor = {
  en:{million:1,billion:1000,trillion:1e6},
  fr:{million:1,milliard:1000,billion:1e6},
  es:{'millón':1,millones:1,'mil millones':1000,'billón':1e6,billones:1e6},
  ar:{مليون:1,مليار:1000,تريليون:1e6}
}
function scaledNumbers(t,locale){
  const text=String(t??'').replace(/\[[^\]]*\]\(((?:[^()]|\([^()]*\))+)\)/g,' ')
    .replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776))
  const result=[]
  for(const [,raw,label] of text.matchAll(/(\d+(?:(?:[.,٫٬]\d+)|(?:[ \u00a0\u202f]\d{3}(?!\d)))*)\s*(?:US\$|\$|€|£)?\s*(trillions?|billions?|millions?|milliards?|mil\s+millones|[bm]ill[oó]n(?:es)?|تريليون|مليار|مليون)(?![a-z])/gi)){
    const unit=label.toLowerCase().replace(/\s+/g,' ').replace(locale==='es'?/$/:/s$/,'')
    const scale=factor[locale]?.[unit], values=numbers(raw,locale)
    if(scale && values.length===1)result.push(+(values[0]*scale).toPrecision(14))
  }
  return result.sort((a,b)=>a-b)
}
function mismatch(en,translated,locale) {
  const a=numbers(en,'en'), b=numbers(translated,locale)
  // Flag substitutions separately from omitted values. Equal lengths help
  // distinguish these from a date or quantity expressed in words.
  if(!a.length || a.length!==b.length) return
  const aa=a.slice(), bb=[]
  for(const v of b){
    const i=aa.indexOf(v)
    if(i<0)bb.push(v)
    else aa.splice(i,1)
  }
  if(aa.length)return {en:aa,local:bb}
}
function run(folder) {
  require('./register-typescript.cjs')
  const {sourceBlocks,sourceFaqs}=require('./translation-library.cjs')
  const {getPublishedArticles}=require('../src/data/articles.ts')
  const {publishedTranslations}=require('../src/lib/i18n/registry.ts')
  const articles=getPublishedArticles().sort((a,b)=>a.slug.localeCompare(b.slug,'en'))
  const byPath=new Map(publishedTranslations.map(r=>[r.locale+r.englishPath,r]))
  fs.mkdirSync(folder,{recursive:true})
  let fields=0,flagged=0,editions=0,scalePairs=0,scaleDifferences=0
  for(let i=0;i<articles.length;i+=20){
    const batch=[]
    for(const article of articles.slice(i,i+20)){
      const blocks=sourceBlocks(article)
      for(const locale of ['fr','es','ar']){
        const slug=article.slug, r=byPath.get(locale+'/articles/'+slug+'/'), flags=[], scales=[]
        assert(r && blocks.length===r.content.length,slug)
        const check=(field,en,local)=>{
          fields++
          const diff=mismatch(en,local,locale)
          if(diff)flags.push({field,...diff})
          const left=scaledNumbers(en,'en'),right=scaledNumbers(local,locale)
          if(left.length && right.length===left.length){
            scalePairs++
            if(left.some((x,k)=>x!==right[k])){
              scales.push({field,enMillions:left,localMillions:right})
              scaleDifferences++
            }
          }
        }
        for(const k of ['title','seoTitle','excerpt'])check(k,article[k],r[k])
        check('description',article.metaDescription,r.description)
        check('image',article.coverAlt,r.image.alt)
        blocks.forEach((b,j)=>{
          const t=r.content[j]
          if(b.type==='table'){
            check('table '+j,b.caption,t.caption)
            b.rows.forEach((row,k)=>row.forEach((v,l)=>check('cell '+[j,k,l].join('/'),v,t.rows[k][l])))
          }else check('block '+j,b.text,t.text)
        })
        const faq=sourceFaqs(article,Boolean(r.faq?.length))
        ;(r.faq||[]).forEach((q,j)=>{for(const k of ['question','answer'])check('faq '+j+' '+k,faq[j][k],q[k])})
        flagged+=flags.length
        editions++
        batch.push({slug,locale,flags,scales})
      }
    }
    fs.writeFileSync(path.join(folder,'quantities-'+String(i/20+1).padStart(2,'0')+'.json'),JSON.stringify({scope:'Possible numeric substitutions only. No semantic verification.',batch}))
  }
  console.log({editions,fields,flagged,scalePairs,scaleDifferences})
}
if(require.main===module)run(process.argv[2])
module.exports={numbers,mismatch,scaledNumbers}
