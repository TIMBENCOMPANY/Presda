const fs=require('fs'),cp=require('child_process'),assert=require('assert/strict'),Module=require('module');
require('./register-typescript.cjs');const load=Module._load;Module._load=function(n,...a){return n==='server-only'?{}:load.call(this,n,...a)};
const {newsNov15Articles:articles}=require('../src/data/newsNov15Articles.ts');
const {publishedTranslations}=require('../src/lib/i18n/registry.ts');
const {selectHomeArticles,homeHeroSlugs}=require('../src/lib/homeSelection.ts');
const slug='achraf-hakimi-caf-african-player-year-2026',article=articles.find(a=>a.slug===slug);
assert(article);assert.equal(article.id,'710');assert.equal(article.category,'Sport');assert.equal(article.schemaType,'NewsArticle');
assert.equal(homeHeroSlugs[0],slug);assert.equal(homeHeroSlugs.length,14);
const prior=p=>cp.execFileSync('git',['show','06b242cd3b8071d7ea63c9a8bb184dd81f621bbe:'+p],{encoding:'utf8',maxBuffer:120e6});
const old=prior('src/data/newsNov15Articles.ts'),before=JSON.parse(old.slice(old.indexOf('= [')+2,old.lastIndexOf(']')+1));
assert.deepEqual(articles.filter(a=>a.id!=='710'),before,'Preserve every existing article');
for(const p of ['src/components/FeaturedCarousel.tsx','src/components/HomeImage.tsx','src/components/HomeReferenceExperience.tsx','src/components/Header.tsx','src/app/globals.css'])assert.equal(fs.readFileSync(p,'utf8').replaceAll('\r\n','\n'),prior(p).replaceAll('\r\n','\n'),'Preserve design and interaction: '+p);
const layout=fs.readFileSync('src/components/ArticleLayout.tsx','utf8').replaceAll('\r\n','\n').replaceAll(JSON.stringify(slug)+',','').replace('['+JSON.stringify(slug)+'].includes(article.slug) ||  ','').replace('!['+JSON.stringify(slug)+'].includes(article.slug) && ','').replace('['+JSON.stringify('/articles/'+slug+'.jpg')+'].includes(article.coverImage) || ','');
assert.equal(layout,prior('src/components/ArticleLayout.tsx').replaceAll('\r\n','\n'),'Shared layout changes only register the new hero and its localized font/caption policy');
for(const locale of ['en','fr','ar','es']){
 const selected=selectHomeArticles(require('../src/data/articles.ts').getPublishedArticles(),new Date('2026-12-03T12:00:00Z'),locale,publishedTranslations);assert.equal(selected.featured[0].slug,slug);
 const record=locale==='en'?article:JSON.parse(fs.readFileSync(`src/data/localizations/articles/${slug}/${locale}.json`,'utf8'));
 assert(!/\u2014|&mdash;|&#8212;|&#x2014;|\| PRESDA/i.test(JSON.stringify(record)));
}
assert.equal(article.references.length,8);assert(article.references[0].url.includes('cafonline.com'));assert(article.content.join(' ').includes('21:09'));
console.log('PASS: Hakimi leads all four homepages; eight primary citations; all previous articles, carousel design and navigation preserved.');
