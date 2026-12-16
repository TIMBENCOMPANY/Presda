#!/usr/bin/env node
'use strict';

// Offline evidence inventory. It never certifies facts, fluency, rights or originality.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const cp = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
const MEDICAL_TOPIC = /(?:^|[\s-])(?:cancer|adhd|ocd|bipolar|narcissism|misophonia|heterochromia|diabetes|depression|autism|schizophrenia|alzheimer|dementia|plastic-surgery|medical|treatment|therapy)(?:[\s-]|$)/i;
const AUTOMATED_REVIEWER = /\b(?:codex|chatgpt|openai|automated|automation|llm)\b|\bai[- ](?:assisted|generated|review|translation)\b|^ai$/i;
const CHECKS = ['facts', 'sourceTraceability', 'originality', 'imageRights'];

function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().filter(k => value[k] !== undefined).map(k => [k, stable(value[k])]));
  return value;
}
function contentHash(edition, legacy = false) {
  return crypto.createHash('sha256').update(JSON.stringify(stable({
    url: edition.url, title: edition.title, author: edition.author, paragraphs: edition.paragraphs,
    references: edition.references, image: edition.image, alt: edition.alt, faq: edition.faq,
    rights: edition.rights, creator: edition.creator,
    // Keep the old digest for comparing historical evidence only. Never
    // accept it as a current review when these reader-facing fields exist.
    presentation: legacy ? undefined : edition.presentation
  }))).digest('hex');
}
function httpUrl(value) {
  try { const u = new URL(value); return ['http:', 'https:'].includes(u.protocol) && Boolean(u.hostname) && !u.username && !u.password; }
  catch { return false; }
}
function markdownLinks(text) { return [...text.matchAll(/\[[^\]]+\]\(((?:[^\s()]|\([^\s()]*\))+)(?:\s+"[^"]*")?\)/g)].map(x => x[1]); }
function internalReference(value) { return typeof value === 'string' && /^\/(?!\/)/.test(value) && !value.includes('\\'); }
function normalizeProse(text) {
  return text.replace(/\[([^\]]+)\]\((?:[^()]|\([^()]*\))+\)/g, '$1').normalize('NFKC').toLocaleLowerCase('en').replace(/\s+/g, ' ').trim();
}
function validEvidencePointer(value, root) {
  if (typeof value !== 'string' || !value.trim()) return false;
  if (httpUrl(value)) return true; // A syntactically valid URL is a pointer, not proof of its contents.
  if (path.isAbsolute(value) || /^[a-z][a-z\d+.-]*:/i.test(value)) return false;
  const resolved = path.resolve(root, value);
  return resolved.startsWith(root + path.sep) && fs.existsSync(resolved) && fs.statSync(resolved).isFile();
}
function recordedReview(check, root) {
  return Boolean(check && check.kind === 'human' && typeof check.reviewer === 'string' && check.reviewer.trim()
    && !AUTOMATED_REVIEWER.test(check.reviewer) && !/^presda(?: editorial| sport)?$/i.test(check.reviewer.trim())
    && validReviewDate(check.reviewedAt)
    && Array.isArray(check.evidence) && check.evidence.length && check.evidence.every(x => validEvidencePointer(x, root)));
}
function validReviewDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false;
  const date = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
function auditEditions(editions, evidence = {}, root = ROOT) {
  const reviewRecords = evidence.editions || {};
  const repeated = new Map();
  for (const edition of editions) {
    for (const paragraph of edition.paragraphs) {
      if (/^#{1,6}\s|^\[\[/.test(paragraph) || paragraph.trim().split(/\s+/).length < 30) continue;
      const key = edition.locale + ':' + normalizeProse(paragraph);
      if (!repeated.has(key)) repeated.set(key, new Set());
      repeated.get(key).add(edition.url);
    }
  }
  const duplicates = [...repeated].filter(([, urls]) => urls.size >= 3).map(([text, urls]) => ({ text: text.slice(text.indexOf(':') + 1), urls: [...urls].sort() })).sort((a, b) => a.text.localeCompare(b.text));
  const rows = editions.map(edition => {
    const errors = [], reviewRequired = [], hash = contentHash(edition);
    const add = (code, detail) => reviewRequired.push({ code, detail });
    const allRefs = edition.references.filter(x => typeof x === 'string' && x.trim());
    const refs = allRefs.filter(x => !internalReference(x));
    const inline = edition.paragraphs.flatMap(markdownLinks).filter(x => /^https?:/i.test(x));
    for (const link of new Set([...refs, ...inline])) if (!httpUrl(link)) errors.push({ code: 'SOURCE_URL_INVALID', detail: link });
    if (!refs.length && !inline.length) add('SOURCE_REFERENCE_MISSING', 'No external source pointer was found. This does not determine whether the article is original reporting.');
    if (refs.length && !inline.length) add('CLAIM_SOURCE_MAPPING_REVIEW', 'References exist but there are no inline external links; check support beside important claims.');
    if (!edition.author?.trim()) errors.push({ code: 'AUTHOR_MISSING', detail: 'Published article has no author attribution.' });
    const record = reviewRecords[edition.url];
    const current = record?.contentHash === hash;
    if (record && !current) add('STALE_REVIEW_RECORD', 'Recorded review does not match the current content hash.');
    const medical = MEDICAL_TOPIC.test(edition.slug + ' ' + edition.title);
    const required = [...CHECKS, ...(edition.locale !== 'en' ? ['translation'] : []), ...(medical ? ['medical'] : [])];
    const checks = {};
    for (const type of required) {
      const check = current ? record.checks?.[type] : undefined;
      checks[type] = recordedReview(check, root) ? 'human_review_recorded_not_independently_certified' : 'not_established';
      if (checks[type] === 'not_established') add(type.toUpperCase() + '_REVIEW_EVIDENCE_REQUIRED', type === 'medical'
        ? 'Topic-name screen indicates a possible medical subject. Confirm scope and obtain actual qualified clinical review where appropriate.'
        : 'Record the actual reviewer, current content hash and source/work evidence. Automated metadata is not human review.');
      if (check && check.kind === 'human' && AUTOMATED_REVIEWER.test(check.reviewer || '')) errors.push({ code: 'AUTOMATED_REVIEW_MISLABELED', detail: type + ' names an automated reviewer as human.' });
      if (checks[type] !== 'not_established' && type === 'medical' && !check.credentials?.trim()) {
        checks[type] = 'not_established';
        add('MEDICAL_CREDENTIALS_NOT_RECORDED', 'A medical review record requires real relevant credentials. The tool cannot verify a license or qualification.');
      }
    }
    for (const field of ['license', 'acquireLicensePage']) if (edition.rights?.[field] && !httpUrl(edition.rights[field])) errors.push({ code: 'IMAGE_RIGHTS_URL_INVALID', detail: field + ': ' + edition.rights[field] });
    if (!edition.image) errors.push({ code: 'IMAGE_MISSING', detail: 'No article hero source recorded.' });
    if (!edition.alt?.trim()) add('IMAGE_ALT_REVIEW', 'Hero alt text is empty; inspect its actual role before changing accessibility text.');
    if (duplicates.some(x => x.urls.includes(edition.url))) add('EXACT_INTERNAL_REPETITION', 'At least one prose block of 30+ whitespace-delimited words appears in three editions of the same language. Review context; this is not proof of plagiarism or spam.');
    // Human review can explain a proper reference-list style, first-hand work or
    // intentional quotation without forcing an unnecessary article rewrite.
    for (let i = reviewRequired.length - 1; i >= 0; i--) {
      const code = reviewRequired[i].code;
      if ((['SOURCE_REFERENCE_MISSING', 'CLAIM_SOURCE_MAPPING_REVIEW'].includes(code) && checks.sourceTraceability !== 'not_established')
        || (code === 'EXACT_INTERNAL_REPETITION' && checks.originality !== 'not_established')) reviewRequired.splice(i, 1);
    }
    return { url: edition.url, slug: edition.slug, locale: edition.locale, contentHash: hash,
      legacyContentHash: contentHash(edition, true), author: edition.author,
      sources: { referencePointers: refs.length, inlineExternalPointers: inline.length, internalReferencePointers: allRefs.length - refs.length },
      translationReviewLabel: edition.translationReview?.reviewer || null,
      possibleMedicalTopic: medical, image: { source: edition.image, rightsMetadata: edition.rights || {}, creatorMetadata: edition.creator || null },
      checks, errors, reviewRequired };
  }).sort((a, b) => a.url.localeCompare(b.url));
  return { schemaVersion: 1, limitations: [
    'Offline metadata and exact-text checks cannot establish factual truth, source authority, native fluency, clinical competence, originality, lawful image rights or Google policy compliance.',
    'A recorded human review is an attestation requiring independent editorial verification, not a certification by this tool.',
    'Medical screening is heuristic by title/slug and can miss subjects or overflag historical coverage. Editor classification remains necessary.',
    'Optional image license fields may correctly be absent. A credit, creator name, AI label or valid URL alone does not establish ownership or permission.',
    'Originality comparison is internal, exact normalized prose only, same-language editions, at least 30 whitespace-delimited words and three matching editions. It does not search the web.',
    'Existing translation parity tests must also pass; this audit does not replace them.'
  ], summary: { editions: rows.length, articleFamilies: new Set(rows.map(x => x.slug)).size,
    deterministicErrors: rows.reduce((sum, x) => sum + x.errors.length, 0),
    editionsRequiringReview: rows.filter(x => x.reviewRequired.length).length,
    possibleMedicalEditions: rows.filter(x => x.possibleMedicalTopic).length, repeatedPassages: duplicates.length }, duplicates, editions: rows };
}

function loadEditions(root = ROOT) {
  require(path.join(root, 'tools/register-typescript.cjs'));
  const { getPublishedArticles } = require(path.join(root, 'src/data/articles.ts'));
  const { publishedTranslations } = require(path.join(root, 'src/lib/i18n/registry.ts'));
  const { translationArticle } = require(path.join(root, 'src/lib/i18n/article-presentation.ts'));
  const { getArticleReferences } = require(path.join(root, 'src/lib/articleSeo.ts'));
  const { getImageRights } = require(path.join(root, 'src/lib/imageRights.ts'));
  const { getImageCreator } = require(path.join(root, 'src/lib/imageCreators.ts'));
  const articles = getPublishedArticles(), bySlug = new Map(articles.map(a => [a.slug, a]));
  const { sourceBlocks, sourceFaqs } = require(path.join(root, 'tools/translation-library.cjs'));
  const imageNotes = require(path.join(root, 'src/data/recoveryImageNotes.json'));
  const convert = (a, slug, locale, url, translation) => ({ slug, locale, url: 'https://presda.com' + url,
    title: a.title, author: a.author, paragraphs: a.content || [], faq: a.faq || [],
    references: getArticleReferences(a).map(r => r.url).filter(Boolean), image: a.coverImage, alt: a.coverAlt,
    rights: getImageRights(a.coverImage), creator: getImageCreator(a.coverImage), translationReview: translation?.review,
    presentation: {
      seoTitle: translation?.seoTitle ?? a.seoTitle, description: translation?.description ?? a.metaDescription,
      excerpt: a.excerpt, category: a.category, date: a.date, modified: a.lastUpdated,
      headlineHighlights: a.headlineHighlights, quote: a.quote, imageNote: imageNotes[a.coverImage],
      citations: getArticleReferences(a).map(({name,url})=>[name,url]),
      blocks: translation?.content ?? sourceBlocks(a), faq: translation?.faq ?? sourceFaqs(a)
    } });
  const editions = articles.map(a => convert(a, a.slug, 'en', '/articles/' + a.slug + '/'));
  for (const r of publishedTranslations.filter(r => r.kind === 'article')) {
    const slug = r.englishPath.match(/^\/articles\/([^/]+)\/$/)?.[1], a = bySlug.get(slug);
    if (!a) throw new Error('Translation has no published English source: ' + r.path);
    editions.push(convert(translationArticle(r, a), slug, r.locale, r.path, r));
  }
  return editions;
}
function literalArticleObjects(text) {
  const ts = require('typescript');
  const ast = ts.createSourceFile('source.ts', text.replace(/\r\n/g, '\n'), ts.ScriptTarget.Latest, true);
  const result = new Map();
  function visit(node) {
    if (ts.isObjectLiteralExpression(node)) {
      const slug = node.properties.find(p => ts.isPropertyAssignment(p) && (p.name?.getText(ast).replace(/["']/g, '') === 'slug') && ts.isStringLiteralLike(p.initializer));
      if (slug) result.set(slug.initializer.text, node.getText(ast));
    }
    ts.forEachChild(node, visit);
  }
  visit(ast); return result;
}
function changedSlugs(base, root = ROOT) {
  const git = args => cp.execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 100 * 1024 * 1024 });
  const commit = git(['rev-parse', '--verify', base + '^{commit}']).trim();
  const tracked = git(['diff', '--name-only', '--diff-filter=AMRD', commit, '--', 'src/data']);
  const untracked = git(['ls-files', '--others', '--exclude-standard', '--', 'src/data']);
  const slugs = new Set(), unscoped = [];
  for (const file of new Set((tracked + '\n' + untracked).trim().split(/\r?\n/).filter(Boolean))) {
    const localeSlug = file.match(/^src\/data\/localizations\/articles\/([^/]+)\/(?:fr|ar|es)\.json$/)?.[1];
    if (localeSlug) { slugs.add(localeSlug); continue; }
    if (!/\.tsx?$/.test(file)) continue;
    const filename = path.join(root, file);
    const after = literalArticleObjects(fs.existsSync(filename) ? fs.readFileSync(filename, 'utf8') : '');
    let beforeText = '';
    try { beforeText = git(['show', commit + ':' + file]); } catch { /* New source file. */ }
    const before = literalArticleObjects(beforeText);
    for (const [slug, value] of after) if (before.get(slug) !== value) slugs.add(slug);
    for (const slug of before.keys()) if (!after.has(slug)) slugs.add(slug);
    if (!after.size && !before.size) unscoped.push(file);
  }
  return { base: commit, slugs: [...slugs].sort(), unscopedDataModules: unscoped };
}
function parseArgs(args) {
  const options = { slugs: [], requireReview: false };
  for (let i = 0; i < args.length; i++) {
    const key = args[i];
    if (key === '--require-review') options.requireReview = true;
    else if (['--base', '--output', '--evidence', '--slug'].includes(key)) {
      const value = args[++i]; if (!value || value.startsWith('--')) throw new Error('Missing value for ' + key);
      if (key === '--slug') options.slugs.push(value); else options[key.slice(2)] = value;
    } else throw new Error('Unknown option: ' + key);
  }
  if (options.requireReview && !options.base && !options.slugs.length) throw new Error('--require-review needs --base or --slug; do not blanket-block legacy articles.');
  return options;
}
function main(args) {
  const options = parseArgs(args), all = loadEditions(), scope = options.base ? changedSlugs(options.base) : null;
  const selected = new Set([...(scope?.slugs || []), ...options.slugs]);
  const editions = options.base || options.slugs.length ? all.filter(x => selected.has(x.slug)) : all;
  const evidence = options.evidence ? JSON.parse(fs.readFileSync(path.resolve(options.evidence), 'utf8')) : {};
  const report = auditEditions(editions, evidence);
  report.scope = scope || { selectedSlugs: options.slugs.length ? [...selected].sort() : 'all_published' };
  const unknownSlugs = [...selected].filter(slug => !all.some(x => x.slug === slug));
  report.scope.unknownSelectedSlugs = unknownSlugs;
  report.summary.scopeErrors = unknownSlugs.length + (scope?.unscopedDataModules.length || 0);
  const serialized = JSON.stringify(report, null, 2) + '\n';
  if (options.output) {
    const outputPath = path.resolve(options.output);
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, serialized);
  }
  else process.stdout.write(serialized);
  console.error('Editorial evidence audit: ' + JSON.stringify(report.summary));
  if (report.summary.deterministicErrors || report.summary.scopeErrors || (options.requireReview && report.summary.editionsRequiringReview)) process.exitCode = 1;
}
module.exports = { auditEditions, contentHash, changedSlugs, literalArticleObjects, parseArgs, loadEditions, recordedReview };
if (require.main === module) { try { main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 1; } }
