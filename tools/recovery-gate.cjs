// Deterministic checks only. A green result is never evidence of a human review.
const fs = require('node:fs')
const crypto = require('node:crypto')
const assert = require('node:assert/strict')
const baseline = require('../config/recovery-baseline.json')
const hash = x => crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex')
const canonical = path => 'https://presda.com'+path
const date = value => /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value

function validateInlineLabels(url, article) {
  // Hosts may occur in prose. Reject only placeholder labels on actual links.
  const text = JSON.stringify([article.content, article.faq])
  const match = text.match(/\[(?:source|fuente|المصدر)\s*[:·]\s*(?:https?:\/\/)?[a-z0-9.-]+\.[a-z]{2,}\/?(?:\s*\(\d+\))?\]\(https?:\/\//i)
  assert.ok(!match, url+' domain-only inline source '+match?.[0])
}

// Original titles and proper names can be intentional. Report for review only.
function copiedInlineLabels(article, translation) {
  const body = JSON.stringify([translation.content, translation.faq])
  const local = new Map(translation.sources.map(r => [r.url, r.label]))
  return article.references.flatMap(({url, name}) => {
    if (!local.has(url) || local.get(url) === name) return []
    const marker = JSON.stringify('['+name+']('+url+')').slice(1,-1)
    const occurrences = body.split(marker).length - 1
    return occurrences ? [{url, name, localized:local.get(url), occurrences}] : []
  })
}

function validateEdition(row) {
  const {url, title, seo, description, published, updated, refs, alt, image} = row
  for (const v of [title,seo,description,alt,image]) assert.ok(v?.trim(),url+' missing metadata')
  assert.ok(date(published) && date(updated) && published<=updated,url+' invalid dates')
  assert.ok(refs.length,url+' missing references')
  const urls=new Set(), labels=new Set()
  for (const {name,label,url:href} of refs) {
    const text=(name??label)?.trim()
    assert.ok(text && !labels.has(text),url+' ambiguous reference '+text)
    assert.ok(!/^(?:(?:source|fuente|المصدر)\s*[:·]\s*)?(?:https?:\/\/)?[a-z0-9.-]+\.[a-z]{2,}\/?$/i.test(text),
      url+' domain-only reference '+text)
    labels.add(text)
    const u=new URL(href,'https://presda.com/')
    assert.ok(u.protocol==='https:' && !u.username && !u.password && !urls.has(u.href),url+' invalid or repeated URL '+href)
    urls.add(u.href)
  }
}

function gate(){
  require('./register-typescript.cjs')
  const { getPublishedArticles } = require('../src/data/articles.ts')
  const { publishedTranslations, getLanguageAlternates, translationRoutes } = require('../src/lib/i18n/registry.ts')
  const { languageDestination } = require('../src/lib/i18n/routing.ts')
  const { getAdSenseAccountConfig } = require('../src/lib/adsenseAccountConfig.ts')
  const account = require('../config/adsense-account.json')
  const ads = getAdSenseAccountConfig({...process.env,ADSENSE_ENABLED:'true',GOOGLE_CMP_ENABLED:'true'})
  assert.equal(account.clientId,'ca-pub-5518078159259141')
  assert.equal(account.servingEnabled,false,'Recovery advertising lock')
  assert.ok(!ads.enabled && !ads.cmpEnabled && !ads.manualSlotId)
  assert.equal(fs.readFileSync('public/ads.txt','utf8').trim(),'google.com, pub-5518078159259141, DIRECT, f08c47fec0942fa0')
  const articles=getPublishedArticles()
  for (const [src,{slug,captions}] of Object.entries(require('../src/data/editorialHeroContext.json'))) {
    assert.equal(articles.find(a=>a.slug===slug)?.coverImage,src,slug+' stale cover context')
    const labels=['en','fr','ar','es'].map(locale=>captions[locale]?.trim())
    assert(labels.every(x=>x && !/\u2014|^TBD$/i.test(x)),slug+' invalid cover caption')
    assert.equal(new Set(labels).size,4,slug+' untranslated cover context')
    assert(/\p{Script=Arabic}/u.test(captions.ar),slug+' Arabic cover context')
  }
  const { getFeatureEvidence, getFeatureEvidenceImages } = require('../src/data/featureEvidencePhotos.ts')
  const translations=publishedTranslations.filter(r=>r.kind==='article')
  const byKey=new Map(translations.map(x=>[x.locale+x.englishPath,x]))
  const editions=[], issues=[], labelChecks=[]
  assert.deepEqual(articles.map(x=>x.slug).sort(),Object.keys(baseline).sort(),'Recovery freeze: preserve all baseline slugs. New articles require release review.')
  assert.equal(articles.length*3,translations.length)
  const dims=require('../src/lib/image-dimensions.generated.json')
  for (const a of articles){
    // Shorter articles must keep every supporting image in reach of the renderer.
    const placements=a.content.map((_,i)=>getFeatureEvidence(a.slug,i)).filter(Boolean)
    for(const locale of ['en','fr','ar','es']){
      const placed=placements.map(photo=>'/articles/'+(photo.localizedFiles?.[locale]??photo.file))
      assert.deepEqual(placed.sort(),[...getFeatureEvidenceImages(a.slug,locale)].sort(),a.slug+' '+locale+' supporting image outside article')
    }
    const original=baseline[a.slug], en='/articles/'+a.slug+'/'
    assert.equal(original.id,a.id,en)
    assert.equal(original.date,a.date,en+' original date')
    assert.equal(original.cover,a.coverImage,en+' hero changed without a provenance decision')
    assert.ok(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug),a.slug)
    const routes={en,fr:original.fr[0],ar:original.ar[0],es:original.es[0]}
    const expected=Object.fromEntries(Object.entries(routes).map(([k,v])=>[k,canonical(v)]))
    expected['x-default']=canonical(en)
    for (const [l,path] of Object.entries(routes)){
      const record=l==='en'?null:byKey.get(l+en),url=canonical(path)
      if(l!=='en'){
        assert.equal(record?.path,path,url)
        assert.equal(record.publishedAt,original[l][2]??a.date,url)
        assert.equal(hash(record.review),original[l][1],url+' original review provenance changed')
        assert.equal(record.image.src,a.coverImage,url+' image mismatch')
        assert.deepEqual(record.sources.map(r=>r.url),a.references.map(r=>r.url),url+' citation mismatch')
        for (const finding of copiedInlineLabels(a,record)) labelChecks.push({edition:url,...finding})
        if(l==='ar')assert.ok(/\p{Script=Arabic}/u.test(record.title+' '+record.description),url+' no Arabic script')
        if(record.image.width && dims[a.coverImage] && (record.image.width!==dims[a.coverImage].width || record.image.height!==dims[a.coverImage].height))issues.push([url,'hero dimensions differ from registry'])
      }
      const item={url,title:record?.title??a.title,seo:record?.seoTitle??a.seoTitle,description:record?.description??a.metaDescription,
        published:record?.publishedAt??a.date,updated:record?.updatedAt??a.lastUpdated??a.date,refs:record?.sources??a.references,alt:record?.image.alt??a.coverAlt,image:a.coverImage}
      validateEdition(item)
      validateInlineLabels(url,record??a)
      assert.deepEqual(getLanguageAlternates(path),expected,url+' hreflang')
      for(const [dest,target] of Object.entries(routes))assert.equal(languageDestination(path,dest,translationRoutes),target,url+' selector '+dest)
      editions.push(item)
    }
  }
  assert.equal(new Set(editions.map(x=>x.url)).size,editions.length)
  fs.mkdirSync('.seo-cache',{recursive:true})
  fs.writeFileSync('.seo-cache/recovery-issues.json',JSON.stringify(issues,null,2))
  fs.writeFileSync('.seo-cache/inline-language-review.json',JSON.stringify(labelChecks,null,2))
  if (labelChecks.length) console.warn(labelChecks.length+' inline citation labels need language review')
  console.log('Recovery gate:',editions.length,'editions,',editions.length*4,'language destinations,',issues.length,'dimension flags')
}
module.exports={gate,validateEdition,validateInlineLabels,copiedInlineLabels}
if(require.main===module)gate()
