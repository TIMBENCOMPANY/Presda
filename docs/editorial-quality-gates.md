# Editorial evidence gate

This offline tool supports the existing publishing, multilingual and SEO tests. It does not certify accuracy, originality, translation fluency, medical expertise, image permissions or Google policy compliance. It does not change article content, metadata, dates, imagery or production behavior.

## Commands

```powershell
node tools/test-editorial-quality.cjs
node tools/editorial-quality-audit.cjs --output editorial-quality-report.json
node tools/editorial-quality-audit.cjs --base origin/main --output changed-editorial-report.json
node tools/editorial-quality-audit.cjs --slug article-slug --require-review --evidence path/to/real-review-records.json --output selected-review-report.json
```

`--base` resolves a real Git commit and selects article families whose literal TypeScript article objects or raw locale records changed, including untracked raw records. All four editions of those families are included. Generated JSON is not used to infer article scope. Unscoped changed data modules are reported as scope errors; resolve scope manually with `--slug` rather than asserting that no articles changed. A change to a shared template needs the existing technical tests as well. No remote requests are made.

Default mode fails only deterministic errors: invalid source/rights URL syntax, absent author/image, falsely labeled automated human review, or unresolved scope. Missing optional license properties do not fail. Evidence gaps are a human review queue, not proof that an article is false, infringing, unoriginal or unfit to be indexed. Default mode does not silently certify legacy articles.

`--require-review` also fails unresolved evidence gaps and must be restricted with `--base` or `--slug`. Use this deliberate gate for substantive new or revised articles after actual editorial review. Do not blanket-enable it for all legacy articles and fabricate approvals to make it pass. A small link cleanup still needs proportionate human review, but does not justify rewriting every existing article.

## Evidence records

Optional evidence JSON has an `editions` object keyed by exact canonical article URL. Each record contains the current `contentHash` printed by the audit and a `checks` object. Checks are `facts`, `sourceTraceability`, `originality`, `imageRights`, `translation` for non-English editions, and `medical` for possible medical topics. A check contains:

- `kind`: `human` only for an actual human review.
- `reviewer`: the real reviewer identity, with permission and an appropriate accountable record.
- `reviewedAt`: the real review date in YYYY-MM-DD format, never an artificial article freshness date.
- `evidence`: nonempty array of relevant source URLs or existing repository-relative files documenting the review. URL syntax is checked, not the linked document's truth or licensing force.
- `credentials`: for medical checks, actual relevant qualifications. The tool cannot verify a license, specialty or identity.

No review records are supplied or inferred automatically. Do not use a placeholder person, organizational byline, Codex label, model output or source-link list as a fabricated human signoff. A hash mismatch makes earlier review evidence stale. The hash covers the edition's URL, title, author, prose, FAQs, references, hero/alt, image-rights metadata and creator metadata, so material changes require renewed review. A matching hash does not establish that the recorded review happened; maintain the real source documents and reviewer accountability.

## Required human work

1. **Facts and traceability:** check dates, numbers, denominators, names, quotations, uncertainty and causal language against the actual source. Put an identifiable source beside important claims. An external link alone does not support every paragraph or make a source authoritative. Record specific checks and unresolved limitations.
2. **Translations:** a qualified language editor checks meaning, negation, uncertainty, specialist terminology, dates, titles and cultural context against the English source. Preserve EN/FR/AR/ES URLs and Arabic RTL. Run existing parity, citation and invariant-block tests as separate safeguards. Automated or “native” wording in internal reviewer labels is not evidence of a native human reviewer.
3. **Medical:** confirm whether the topic screen is applicable; it is heuristic and can miss subjects. Use a genuinely qualified reviewer for health claims, primary research and current relevant clinical guidance. Distinguish preclinical work, observational association and clinical efficacy; avoid unsupported cures, diagnosis or prescribing advice. Never invent clinical signoff.
4. **Images:** establish the actual creator/source, usage basis, license terms and any AI assistance per asset. A filename, PRESDA credit, supplied image or generated illustration does not establish ownership. Preserve correct credits and add license/acquisition URLs only when verified. Optional missing licensing schema is not a reason to invent rights. Inspect reader-facing disclosures separately; this tool does not render the page or infer that disclosure is visible.
5. **Originality and value:** identify what the article adds for its specific reader intent. The detector flags only exact normalized long paragraphs repeated in three editions of the same language. It is not an external plagiarism check, semantic similarity model or Google spam classifier. A shared design, translation workflow, article count or short article alone is not a violation. Verify external paraphrasing, fair quotation and useful synthesis manually.

## Output and maintenance

The JSON includes exact URLs, current content hashes, source-pointer counts, possible medical topics, image metadata, recorded review status, deterministic errors and review-required reasons. Results are sorted and deterministic without a generated “freshness” date. Keep reports outside published assets and review the changed-article queue before merging. Do not convert warning counts into an algorithmic penalty claim or a promise of traffic recovery.

Primary guidance: [Google helpful-content assessment](https://developers.google.com/search/docs/fundamentals/creating-helpful-content), [scaled-content abuse policy](https://developers.google.com/search/docs/essentials/spam-policies#scaled-content), and [Google image metadata guidance](https://developers.google.com/search/docs/appearance/structured-data/image-license-metadata).
