const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
require('./register-typescript.cjs');
const {getPublishedArticles}=require('../src/data/articles.ts');
const {publishedTranslations}=require('../src/lib/i18n/registry.ts');
const {getImageCreator}=require('../src/lib/imageCreators.ts');
const {getImageRights}=require('../src/lib/imageRights.ts');
const {articleTables}=require('../src/lib/articleTables.ts');
const {isEditorialMonetizationHeld,reviewedManualPlacements}=require('../src/lib/adPlacementPolicy.ts');
const account=require('../config/adsense-account.json');
const media=require('../docs/editorial/adsense-final-clearance/media-provenance.json');
const articles=getPublishedArticles();
assert.equal(new Set(media.map(x=>x.slug)).size,8);
for(const item of media){
 const bytes=fs.readFileSync('public'+item.image);
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),item.sha256);
 assert.notEqual(item.sha256,item.retiredSha256);
 assert.deepEqual(getImageCreator(item.image),{'@type':'Organization',name:'PRESDA'});
 assert.equal(getImageRights(item.image).license,undefined,'No invented licence');
 assert.equal(getImageRights(item.image).copyrightNotice,undefined,'No invented copyright owner');
 const svg=fs.readFileSync('docs/editorial/adsense-final-clearance/'+item.sourceSvg,'utf8');
 assert(!/<image|<text|https?:\/\/(?!www.w3.org)/i.test(svg),'No third-party images, fonts or external SVG inputs');
}
const slug='worlds-most-valuable-companies-in-2026',a=articles.find(a=>a.slug===slug),table=articleTables['[[MARKET_CAP_2026_TABLE]]'];
assert.equal(table.headers.length,2);assert.equal(table.rows.length,10);
assert(table.rows.every(row=>row.every(cell=>!/[\d$]/.test(cell))),'No historical prices or rank numbers remain in comparison');
for(const locale of ['en','fr','ar','es']){
 const prefix=locale==='en'?'':locale+'/',r=locale==='en'?a:publishedTranslations.find(r=>r.path==='/'+prefix+'articles/'+slug+'/');
 assert(r);const body=locale==='en'?a.content.join(' '):JSON.stringify(r.content);
 assert(!/5\.33|4\.62|4\.10|3\.77|2\.80|2\.15|1\.76|1\.68|1\.46|1\.45/.test(body),'Retired dollar values must not return');
 if(locale!=='en'){const t=r.content.find(b=>b.type==='table'&&b.sourceMarker==='[[MARKET_CAP_2026_TABLE]]');assert(t.rows.every(row=>row.every(cell=>!/[\d$]/.test(cell))));}
 assert(isEditorialMonetizationHeld('/'+prefix+'articles/peter-margaret-dolphin-experiment/'));
}
assert.equal(account.servingEnabled,false);assert.equal(Object.keys(reviewedManualPlacements).length,0);
console.log('PASS: eight original graphic families and thumbnails, provenance hashes, no invented licences, historical values/ranks withdrawn in four editions, Dolphin hold and ads OFF');
