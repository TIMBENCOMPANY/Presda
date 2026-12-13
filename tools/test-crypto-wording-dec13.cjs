const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const {loadEditions}=require('./editorial-quality-audit.cjs');
const hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const expected=[
  {
    "locale": "en",
    "url": "https://presda.com/articles/crypto-market-selloff-bitcoin-security-fears-december-2026/",
    "title": "Crypto Selloff: Bitcoin Falls as Security Fears Shake Markets",
    "image": "/articles/crypto-market-selloff-bitcoin-security-fears-december-2026.jpg",
    "paragraphCount": 18,
    "unchangedBodyHash": "d52f32cb6cf47110aa9fe9ee7e24e1e8a8b35428af91b8eeb1d21da1fdf70f48",
    "referencesHash": "8ec3c3b38fbf148bda3dc27f55c0798ad4b3f902958fcfa86ca9bf65cffca566",
    "unchangedFAQHash": "383ba0cbe4e3c64069773abd16118158b9961a9817167f260aef496e6104318a"
  },
  {
    "locale": "ar",
    "url": "https://presda.com/ar/articles/crypto-market-selloff-bitcoin-security-fears-december-2026/",
    "title": "موجة بيع العملات المشفرة: بيتكوين تتراجع مع مخاوف الأمن",
    "image": "/articles/crypto-market-selloff-bitcoin-security-fears-december-2026.jpg",
    "paragraphCount": 18,
    "unchangedBodyHash": "57f3dcc180ab96516026f8c95af01dcfcd234e6831c23dab44fdb2271730504b",
    "referencesHash": "8ec3c3b38fbf148bda3dc27f55c0798ad4b3f902958fcfa86ca9bf65cffca566",
    "unchangedFAQHash": "6b14eff34dfbab3675b9b35ec51c7c31529ea403dbb500fdf3de05d432e8fbb5"
  },
  {
    "locale": "es",
    "url": "https://presda.com/es/articles/crypto-market-selloff-bitcoin-security-fears-december-2026/",
    "title": "Venta masiva de criptomonedas: bitcoin cae por temores de seguridad",
    "image": "/articles/crypto-market-selloff-bitcoin-security-fears-december-2026.jpg",
    "paragraphCount": 18,
    "unchangedBodyHash": "079c405c13ec3f71f8ad302719f5d27e3556f73c53e0a2ed623169240e452597",
    "referencesHash": "8ec3c3b38fbf148bda3dc27f55c0798ad4b3f902958fcfa86ca9bf65cffca566",
    "unchangedFAQHash": "a073ad13fb04d9ecfb6ea5b121bdb514d3c81299711d66533f9ed595bd6bba40"
  },
  {
    "locale": "fr",
    "url": "https://presda.com/fr/articles/crypto-market-selloff-bitcoin-security-fears-december-2026/",
    "title": "Chute des cryptomonnaies : le bitcoin face aux craintes de sécurité",
    "image": "/articles/crypto-market-selloff-bitcoin-security-fears-december-2026.jpg",
    "paragraphCount": 18,
    "unchangedBodyHash": "0991cd1a64924b080bf617545bee6256d577cd66db32f81a08ccf56ff3337d43",
    "referencesHash": "8ec3c3b38fbf148bda3dc27f55c0798ad4b3f902958fcfa86ca9bf65cffca566",
    "unchangedFAQHash": "a74d34d14debb623029095f99ee94a80e9a7e61bf390c315308cebbf206a31a0"
  }
];
const rows=loadEditions().filter(e=>e.slug==='crypto-market-selloff-bitcoin-security-fears-december-2026');
assert.equal(rows.length,4);
for(const saved of expected){const e=rows.find(r=>r.locale===saved.locale);assert.equal(e.url,saved.url);assert.equal(e.title,saved.title);assert.equal(e.image,saved.image);assert.equal(e.paragraphs.length,saved.paragraphCount);assert.equal(hash(e.paragraphs.filter((_,i)=>i!==3)),saved.unchangedBodyHash,'Unrelated crypto prose changed:'+e.locale);assert.equal(hash(e.faq.filter((_,i)=>i!==2)),saved.unchangedFAQHash,'Unrelated FAQ changed:'+e.locale);assert(!/257/.test(JSON.stringify(e.faq[2])));assert.equal(hash(e.references),saved.referencesHash,'References changed:'+e.locale);assert(!/257|proposed|proposé|propuesta|المقترح/.test(e.paragraphs[3]),'Draft number/framing remains:'+e.locale);assert(e.paragraphs[3].includes('https://www.coingecko.com/en/methodology'));assert(!e.paragraphs[3].includes('\u2014'));}
console.log('PASS: four crypto editions remove only draft headline/number framing; titles, paths, heroes, remaining prose and source lists preserved.');
