const assert = require('node:assert/strict')
{
  const {gaps}=require('./check-image-coverage.cjs')
  const src='/articles/picture.webp',url='/image-assets/01234567890123456789/640.webp'
  const verify=(pairs,exists=()=>true)=>gaps(new Map([[src,[640,1280,2560]]]),{[src]:{width:800}},{[src]:pairs},exists)
  const complete=[[640,url],[800,src]]
  assert.deepEqual(verify(complete),[])
  assert.ok(verify(undefined).length)
  assert.ok(verify([[800,src]]).length)
  assert.ok(verify(complete,v=>v!==url).length)
  assert.ok(verify([[640,src],[800,src]]).length)
}
const {report}=require('./citation-response.cjs')
const articleUrl='https://example.org/long-path/to/original-document'
const classification=result=>report(articleUrl,{status:200,...result}).assessment
assert.equal(classification({title:'404 - page not found | Example'}),'possible-soft-404')
assert.equal(classification({title:'Client Challenge'}),'check-access')
for (const title of ['Site Protection - Verification Required', 'Verificando acceso | Universidad de Chile', 'Güvenlik kontrolü · İSAM Makaleler VT', 'Sorry - Not Allowed', 'Security Check', 'Request Blocked | IT', 'Request Rejected', 'Checking if you&#39;re a real person...', "Making sure you're not a bot!"]) {
  assert.equal(classification({title}), 'check-access', title)
}
assert.equal(classification({title:'How to request a security check'}),'response-received')
assert.equal(classification({status:410}),'missing')
assert.equal(classification({status:403}),'check-access')
assert.equal(classification({final:'https://example.org/en/'}),'check-landing-page')
assert.equal(classification({title:'How to interpret a 404 response'}),'response-received')
assert.equal(classification({error:'ENOTFOUND'}),'unresolved')
const scrubbed=report(articleUrl,{status:200,final:'https://example.org/?ticket=test',location:'/?ticket=test'})
assert.equal(scrubbed.final,'https://example.org/')
assert.ok(!Object.hasOwn(scrubbed,'location'))
const { validateEdition, validateInlineLabels, copiedInlineLabels } = require('./recovery-gate.cjs')
{
  const url='https://example.org/document_(2026)', name='Evidence for "A"'
  const article={references:[{name,url}]}
  const citation='['+name+']('+url+')'
  const local={sources:[{label:'Données',url}],content:[{text:citation}],faq:[{answer:citation}]}
  assert.equal(copiedInlineLabels(article,local)[0].occurrences,2)
  assert.deepEqual(copiedInlineLabels(article,{...local,sources:[{label:name,url}]}),[])
  assert.deepEqual(copiedInlineLabels(article,{...local,content:[name],faq:[]}),[])
}
for (const label of ['Source : example.org','Source · example.org','Fuente: example.org','المصدر: example.org',
  'Source · example.org (2)','Fuente: example.org (13)','المصدر · example.org (3)']) {
  const text = '['+label+'](https://example.org/research)'
  for (const article of [{content:[text]}, {content:[{text}]}, {faq:[{answer:text}]}])
    assert.throws(()=>validateInlineLabels('/test/',article),/domain-only inline source/)
}
validateInlineLabels('/test/',{content:['Source: example.org', '[Source · example.org survey results](https://example.org/data)']})
const ref={name:'Study',url:'https://example.org/study'}
const fixture={title:'Title',seo:'Title',description:'Summary',published:'2026-11-01',updated:'2026-11-01',url:'/test/',refs:[ref],image:'/hero.jpg',alt:'Description'}
validateEdition(fixture)
for (const label of ['example.org','Source · example.org','Fuente: www.example.org','المصدر · example.org','https://example.org/'])
  assert.throws(()=>validateEdition({...fixture,refs:[{label,url:ref.url}]}),/domain-only reference/)
validateEdition({...fixture,refs:[{...ref,name:'Example.org · 2025 survey methods'}]})
for(const bad of [{seo:''},{alt:''},{updated:'2026-10-01'},{updated:'2026-02-30'},{refs:[]},{refs:[ref,{...ref,name:'Other'}]},{refs:[ref,{...ref,url:'https://example.org/other'}]},{refs:[{...ref,url:'javascript:alert(1)'}]}])
  assert.throws(()=>validateEdition({...fixture,...bad}))
require('./register-typescript.cjs')
const { articleReferenceHref } = require('../src/lib/i18n/routing.ts')
const { LocalizedInlineText } = require('../src/components/LocalizedInlineText.tsx')
for (const locale of ['ar','fr','es']) {
  const article = '/articles/psychology-of-brands-why-we-pay-more-for-a-name/'
  const inline = url => LocalizedInlineText({text:'[Read]('+url+')',locale}).find(x=>x?.props)?.props.href
  assert.equal(inline('https://presda.com'+article),'/'+locale+article)
  assert.equal(inline('https://example.com'+article),'https://example.com'+article)
}
const articleRoutes = [{locale:'ar',englishPath:'/articles/history/',path:'/ar/articles/history/'}]
const articleRef='https://presda.com/articles/history/'
assert.equal(articleReferenceHref(articleRef,'ar',articleRoutes),articleRoutes[0].path)
assert.equal(articleReferenceHref('/articles/history','ar',articleRoutes),articleRoutes[0].path)
for(const lang of ['en','fr','es']) assert.equal(articleReferenceHref(articleRef,lang,articleRoutes),articleRef)
for(const href of [articleRef+'#section-2',articleRef+'?part=2','https://example.org/articles/history/','https://presda.com.example.org/articles/history/'])
  assert.equal(articleReferenceHref(href,'ar',articleRoutes),href)
const { values, evaluate } = require('./review-localized-claims.cjs')
const {numbers,mismatch,scaledNumbers}=require('./review-quantities.cjs')
assert.deepEqual(numbers('3.8407 trillion and 2.1702 trillion','en'),[3.8407,2.1702])
assert.deepEqual(scaledNumbers('3.8407 trillion','en'),scaledNumbers('3 840,7 milliards','fr'))
assert.deepEqual(scaledNumbers('1 billón y 2 mil millones','es'),[2000,1000000])
assert.deepEqual(scaledNumbers('١٫٥ مليار','ar'),[1500])
assert.notDeepEqual(scaledNumbers('86 billion','en'),scaledNumbers('86 billones','es'))
assert.deepEqual(numbers('١٬٨١٢ سفينة و٤٫٥ كيلومترات','ar'),[1812,4.5])
assert.deepEqual(numbers('[Report 2025](https://example.org/2025) 1 234,50 €','fr'),[1234.5])
assert.equal(mismatch('€1,234.5 and 0.7','0,7 y 1.234,5 €','es'),undefined)
assert.equal(mismatch('One study from 2019','Deux études','fr'),undefined)
assert.deepEqual(mismatch('In 2024 a total of 218 studies','En 2024, 281 études','fr'),{en:[218],local:[281]})
assert.deepEqual(mismatch('4, 4, 3','3, 4, 3','es'),{en:[4],local:[3]})
for (const range of ['2025/26','2025–26','2025-26','٢٠٢٥/٢٦'])
  assert.deepEqual(values(range).years,['2025','2026'])
assert.deepEqual(values('1999–00').years,['1999','2000'])
assert.deepEqual(values('2005–06').years,['2005','2006'])
for (const date of ['2005-06','2005/06/18','2005-06-12','2005–07','2005–06%'])
  assert.deepEqual(values(date).years,['2005'])
const seasonFlags=[]
evaluate('2025/26','2025–2027','es','title',seasonFlags)
assert.equal(seasonFlags[0].kind,'years')
for (const v of ['٥٩٫٨ بالمئة','59.8 بالمائة','59,8 في المائة','59,8 por ciento','59,8 pour cent','59.8%'])
  assert.deepEqual(values(v).percentages,['59.8'])
const discrepancies=[]
evaluate('59.8%','٥٩٫٧ بالمئة','ar','claim',discrepancies)
assert.equal(discrepancies[0].kind,'percentages')
assert.equal(discrepancies[0].alsoVisible,false)
const dateFlags=[]
evaluate('In 2026 [study](https://example.org/2026)','[Estudio de 2026](https://example.org/2026)','es','date',dateFlags)
evaluate('In 2026 [study](https://example.org/2026)','[Estudio de 2025](https://example.org/2026)','es','year',dateFlags)
assert.deepEqual(dateFlags.map(x=>x.alsoVisible),[true,false])
const {getPublishedArticles}=require('../src/data/articles.ts')
const { getArticleFaqs }=require('../src/lib/articleSeo.ts')
const { withoutRepeatedBibliography }=require('../src/lib/articleSeo.ts')
{
  const references=['One','Two','Three'].map(name=>({name,url:'https://example.org/'+name}))
  const links=references.map(r=>'['+r.name+']('+r.url+')')
  const blocks=['Claim '+links[0],'## Methods','Source selection',...links].map((block,originalIndex)=>({block,originalIndex}))
  const clean=items=>withoutRepeatedBibliography({references},items)
  assert.deepEqual(clean(blocks),blocks.slice(0,3))
  assert.equal(clean(blocks.slice(0,5)).length,5)
  const annotated=structuredClone(blocks)
  annotated[4].block=annotated[4].block.replace('[Two]','[See Table 2]')
  assert.deepEqual(clean(annotated),[...blocks.slice(0,3),annotated[4]])
  annotated[4].block+=' (limitations)'
  assert.deepEqual(clean(annotated),annotated)
  const orphanHeader=blocks.filter(b=>b.originalIndex!==2)
  assert.deepEqual(clean(orphanHeader),orphanHeader)
}
const {organizationJsonLd}=require('../src/lib/seo.ts')
const {getFeatureEvidence,getFeatureEvidenceImages}=require('../src/data/featureEvidencePhotos.ts')
const lunarImage=getFeatureEvidence('chandrayaan-3-india-historic-moon-landing',9)
assert.equal(lunarImage.license,'https://lroc.im-ldi.com/about/terms')
assert.equal(lunarImage.credit,'NASA/GSFC/Arizona State University')
for(const lang of ['en','fr','es','ar']) assert.match(lunarImage.licenseLabels[lang],/LROC/)
for (const key of ['brahim-diaz-real-madrid-contract-2031-report','the-rock-survivor-series-2026-appearance-anniversary']) {
  assert.equal(getFeatureEvidence(key,12),undefined)
  for(const lang of ['en','fr','es','ar']) assert.deepEqual(getFeatureEvidenceImages(key,lang),[])
}
assert.ok(getFeatureEvidence('1904-olympic-marathon-st-louis',14))
const {getAdSenseAccountConfig}=require('../src/lib/adsenseAccountConfig.ts')
const {parseAdSenseConfig}=require('../src/lib/adsenseConfig.ts')
const slug=s=>getPublishedArticles().find(a=>a.slug.startsWith(s))
assert.equal(organizationJsonLd().founder.name,'TIM BEN')
assert.match(slug('depression-').content.join(' '),/38355154/)
assert.ok(slug('morocco-history-').content.some(t=>t.includes('](/articles/idrisid-dynasty-')))
assert.equal(getArticleFaqs(slug('ethiopian-empire-')).length,4)
assert.ok(!getPublishedArticles().some(a=>getArticleFaqs(a).some(q=>q.question==='What is this PRESDA article about?')))
const flags={ADSENSE_CLIENT_ID:'ca-pub-5518078159259141',ADSENSE_MANUAL_SLOT_ID:'12345',GOOGLE_CMP_SCRIPT_URL:'https://fundingchoicesmessages.google.com/i/pub-5518078159259141?ers=1',GOOGLE_CMP_ENABLED:'true',ADSENSE_ENABLED:'true',ADSENSE_LAUNCH_APPROVED:'true',ADSENSE_CSP_VALIDATED:'true',ADSENSE_CSP_PREPARED:'true'}
assert.ok(parseAdSenseConfig(flags).enabled)
assert.ok(!parseAdSenseConfig({...flags,GOOGLE_CMP_SCRIPT_URL:'https://example.org/'}).enabled)
assert.ok(!getAdSenseAccountConfig(flags).enabled && !getAdSenseAccountConfig(flags).cmpEnabled)
import('../config/content-security-policy.mjs').then(({releasePolicy,nonceRehearsal})=>{
  const csp=releasePolicy(require('../config/adsense-account.json'),flags)
  assert.doesNotMatch(csp,/googlesyndication|doubleclick|fundingchoices/)
  assert.throws(()=>nonceRehearsal('invalid'))
  const nonce=require('node:crypto').randomBytes(24).toString('base64')
  const script=nonceRehearsal(nonce).split('; ').find(v=>v.startsWith('script-src'))
  assert.equal(script,"script-src 'nonce-"+nonce+"' 'strict-dynamic'")
  console.log('PASS metadata, dates, citations, duplicate labels, FAQ, founder, discovery link and ad/CMP release lock')
}).catch(e=>{console.error(e);process.exitCode=1})

// A real PubMed URL can point at a paper on a completely different topic.
{
  const articles = require('../src/data/articles.ts').getPublishedArticles()
  const translations = require('../src/lib/i18n/registry.ts').publishedTranslations
  for (const [slug, correct, unrelated] of [
    ['bill-gates-foundation-impact', '19427959', '19561365'],
    ['cats-humans-domestication-history', '23525707', '23239602']
  ]) {
    const editions = [articles.find(a => a.slug === slug),
      ...translations.filter(t => t.englishPath === '/articles/' + slug + '/')]
    assert.equal(editions.length, 4, slug)
    for (const edition of editions) {
      const href = 'https://pubmed.ncbi.nlm.nih.gov/' + correct + '/'
      assert.ok((edition.references || edition.sources).some(r => r.url === href), slug)
      assert.ok(JSON.stringify(edition.content).includes(href), slug)
      assert.ok(!JSON.stringify(edition).includes('pubmed.ncbi.nlm.nih.gov/' + unrelated), slug)
    }
  }
}
