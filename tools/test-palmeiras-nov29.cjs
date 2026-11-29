const fs=require('fs'),assert=require('node:assert/strict');
require('./register-typescript.cjs');
const {palmeirasNov29Article:a}=require('../src/data/palmeirasNov29Article.ts');
const {getPublishedArticles}=require('../src/data/articles.ts');
const {validateArticleParity}=require('./translation-parity.cjs');
const {translationArticle}=require('../src/lib/i18n/article-presentation.ts');
const {articleSocialImage}=require('../src/lib/articleSocialImage.ts');
const {articleImageUrl}=require('../src/lib/articleImageSeo.ts');
const locales=['en','fr','ar','es'];
for(const l of locales.slice(1)){
 const r=require(`../src/data/localizations/articles/${a.slug}/${l}.json`);
 validateArticleParity(r,a);assert(translationArticle(r,a).heroPreserveAspect);
}
assert.equal(getPublishedArticles().filter(x=>x.id===a.id).length,1);
assert.equal(getPublishedArticles().filter(x=>x.slug===a.slug).length,1);
assert.equal(a.schemaType,'NewsArticle');
assert(!/\u2014|&mdash;|&#8212;|&#x2014;/i.test(JSON.stringify(a)));
for(const slug of a.relatedSlugs)assert(getPublishedArticles().some(x=>x.slug===slug));
console.log('PASS: source, translation structure, citations, presentation parity and editorial punctuation');
if(!process.env.BASE_URL)process.exit(0);
const base=process.env.BASE_URL.replace(/\/$/,'');
const {chromium}=require('C:/Users/Microsoft/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
async function main(){
 fs.mkdirSync('test-results/palmeiras-nov29',{recursive:true});
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 const results=[];
 try{
  for(const [width,height] of [[1366,900],[390,844]])for(const locale of locales){
   const p=await browser.newPage({viewport:{width,height}});
   await p.addInitScript(()=>localStorage.setItem('presda.analytics-consent.v1',JSON.stringify({version:1,choice:'rejected',savedAt:Date.now()})));
   const route=(locale==='en'?'':'/'+locale)+'/articles/'+a.slug+'/',canonical='https://presda.com'+route;
   assert.equal((await p.goto(base+route,{waitUntil:'networkidle',timeout:120000})).status(),200);
   await p.evaluate(()=>document.fonts.ready);await p.locator('.article-hero-image').evaluate(i=>i.decode());
   const d=await p.evaluate(()=>{
    const h=document.querySelector('.article-hero'),i=h.querySelector('img'),r=h.getBoundingClientRect(),ir=i.getBoundingClientRect(),s=getComputedStyle(i);
    const box=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:b.height,right:b.right,bottom:b.bottom};};
    return {lang:document.documentElement.lang,dir:document.documentElement.dir,canonical:document.querySelector('link[rel="canonical"]').href,alternates:[...document.querySelectorAll('link[hreflang]')].map(e=>[e.hreflang,e.href]),title:document.title,description:document.querySelector('meta[name="description"]').content,robots:document.querySelector('meta[name="robots"]')?.content,og:document.querySelector('meta[property="og:image"]').content,twitter:document.querySelector('meta[name="twitter:image"]').content,schema:[...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(e=>{const d=JSON.parse(e.textContent);return d['@graph']||d}),overflow:document.documentElement.scrollWidth>innerWidth,fit:s.objectFit,transform:s.transform,natural:[i.naturalWidth,i.naturalHeight],hero:box(h),image:box(i),h1:box(h.querySelector('h1')),deck:box(h.querySelector('.article-hero-deck')),meta:box(h.querySelector('.article-hero-heading > div:last-child')),alt:i.alt,caption:document.querySelector('[data-palmeiras-hero-caption]').textContent};
   });
   assert.equal(d.lang,locale);if(locale==='ar')assert.equal(d.dir,'rtl');
   assert.equal(d.canonical,canonical);assert(!/noindex/i.test(d.robots||''));assert(/max-image-preview:large/.test(d.robots));assert(!d.overflow);
   for(const l of locales)assert(d.alternates.some(([lang,url])=>lang===l&&url==='https://presda.com'+(l==='en'?'':'/'+l)+'/articles/'+a.slug+'/'));
   assert.equal(d.og,articleSocialImage(a.coverImage,a.coverAlt).url);assert.equal(d.twitter,d.og);
   const article=d.schema.find(x=>x['@type']==='NewsArticle');assert(article,'NewsArticle schema');assert(JSON.stringify(article).includes(canonical));assert(JSON.stringify(article.image).includes(articleImageUrl(a.coverImage)));
   assert.equal(article.image.mainEntityOfPage,canonical);
   assert.equal(article.mainEntityOfPage['@type'],'WebPage');
   assert.equal(article.mainEntityOfPage.primaryImageOfPage['@id'],canonical+'#primaryimage');
   assert.equal(d.fit,'contain');assert.equal(d.transform,'none');assert(Math.abs(d.image.width/d.image.height-0.8)<0.02,'Original portrait geometry');
   for(const k of ['h1','deck','meta']){assert(d[k].x>=d.hero.x-1&&d[k].right<=d.hero.right+1,`${k} fits horizontally`);assert(d[k].bottom<=d.hero.bottom+1,`${k} fits vertically`);}
   if(width>=1024)assert(d.meta.bottom<=height,'Reading time above fold');
   assert(d.alt.length>20&&d.caption.length>50);
   await p.screenshot({path:`test-results/palmeiras-nov29/${locale}-${width}.png`,fullPage:true});
   results.push({locale,width,...d});console.log('PASS visual/SEO',locale,width);await p.close();
  }
  const sitemap=await(await fetch(base+'/sitemap.xml')).text();
  const news=await(await fetch(base+'/news-sitemap.xml')).text();
  for(const l of locales){const url='https://presda.com'+(l==='en'?'':'/'+l)+'/articles/'+a.slug+'/';const entry=sitemap.split('<url>').find(x=>x.includes('<loc>'+url+'</loc>'));assert(entry&&entry.includes('<image:loc>'+articleImageUrl(a.coverImage)+'</image:loc>'));assert(news.includes(url));}
  for(const url of [a.coverImage,articleImageUrl(a.coverImage).replace('https://presda.com',''),articleSocialImage(a.coverImage,a.coverAlt).url.replace('https://presda.com','')]){const r=await fetch(base+url);assert.equal(r.status,200);assert(!/noindex/i.test(r.headers.get('x-robots-tag')||''));}
  const robots=await(await fetch(base+'/robots.txt')).text();assert(!/Disallow:\s*\/(?:\s|articles|image-assets)/i.test(robots));
  fs.writeFileSync('test-results/palmeiras-nov29/results.json',JSON.stringify(results,null,2));
  console.log('PASS: all four editions, image responses, reciprocal hreflang, canonicals, NewsArticle/WebPage images and both sitemaps');
 }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exit(1)});
