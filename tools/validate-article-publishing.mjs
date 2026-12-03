const baseUrl = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const canonicalHost = "https://presda.com";
const target = new URL(baseUrl);
if (target.hostname === "presda.com" || target.hostname.endsWith(".presda.com")) {
  throw new Error("Use the offline build gate or a local/preview BASE_URL; bulk production validation is disabled.");
}
const cache = new Map();
let requests = 0;
const maxRequests = Number(process.env.MAX_REQUESTS || 7000);

function unique(values) {
  return [...new Set(values)];
}

function assert(condition, message, errors) {
  if (!condition) {
    errors.push(message);
  }
}

async function fetchText(url) {
  if (++requests > maxRequests) throw new Error(`Validation request limit ${maxRequests} reached`);
  const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(30000) });
  const text = await response.text();
  // Keep compact destination results, never thousands of article bodies.
  cache.set(url, { status: response.status, location: response.headers.get("location") });
  return { response, text };
}

async function checkDestination(url, seen = new Set()) {
  if (seen.has(url) || seen.size > 2) return false;
  seen.add(url);
  if (!cache.has(url)) {
    if (++requests > maxRequests) throw new Error(`Validation request limit ${maxRequests} reached`);
    const response = await fetch(url, { method: "HEAD", redirect: "manual", signal: AbortSignal.timeout(30000) });
    cache.set(url, { status: response.status, location: response.headers.get("location") });
  }
  const response = cache.get(url);
  if (response.status >= 300 && response.status < 400) {
    const location = response.location;
    if (!location) return false;
    const next = new URL(location, url);
    if (next.origin !== target.origin) return false;
    return checkDestination(next.href, seen);
  }
  return response.status === 200;
}

function getCanonical(html) {
  return html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? "";
}

function getJsonLdTypes(html) {
  return [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap((match) => {
    try {
      const data = JSON.parse(match[1]);
      const nodes = Array.isArray(data) ? data : [data];
      return nodes.flatMap((node) => node?.["@type"] ?? []);
    } catch {
      return ["INVALID_JSON_LD"];
    }
  });
}

function getInternalLinks(html) {
  return unique(
    [...html.matchAll(/href="(\/[^"#?]+\/?)"/g)]
      .map((match) => match[1])
      .filter((href) => {
        return !href.startsWith("/_next/") &&
          !href.startsWith("/assets/") &&
          !href.startsWith("/images/") &&
          !href.startsWith("/favicon") &&
          !href.startsWith("/icon");
      })
  );
}

async function validate() {
  const errors = [];
  const sitemapUrl = `${baseUrl}/sitemap.xml`;
  const { response: sitemapResponse, text: sitemap } = await fetchText(sitemapUrl);

  assert(sitemapResponse.status === 200, `sitemap.xml returned ${sitemapResponse.status}`, errors);

  const articleCanonicals = [...sitemap.matchAll(/<loc>(https:\/\/presda\.com\/(?:fr\/|ar\/|es\/)?articles\/[^<]+\/)<\/loc>/g)].map((match) => match[1]);

  assert(articleCanonicals.length > 0, "sitemap contains no article URLs", errors);

  const seen = new Map();
  for (const canonical of articleCanonicals) {
    seen.set(canonical, (seen.get(canonical) ?? 0) + 1);
  }

  for (const [canonical, count] of seen.entries()) {
    assert(count === 1, `${canonical} appears ${count} times in sitemap`, errors);
  }

  for (const canonical of articleCanonicals) {
    const path = new URL(canonical).pathname;
    const pageUrl = `${baseUrl}${path}`;
    const { response, text: html } = await fetchText(pageUrl);
    const jsonLdTypes = getJsonLdTypes(html);
    const links = getInternalLinks(html);

    assert(response.status === 200, `${path} returned ${response.status}`, errors);
    assert(response.status < 300 || response.status >= 400, `${path} redirected instead of returning a clean 200`, errors);
    assert(getCanonical(html) && new URL(getCanonical(html)).href === new URL(canonical).href, `${path} canonical mismatch: ${getCanonical(html) || "missing"}`, errors);
    const robotTags = [...html.matchAll(/<meta\b[^>]*name="(?:robots|googlebot)"[^>]*>/gi)].map(match => match[0]);
    assert(!robotTags.some(tag => /content="[^"]*\bnoindex\b/i.test(tag)), `${path} contains noindex`, errors);
    assert(!/\bnoindex\b/i.test(response.headers.get("x-robots-tag") || ""), `${path} HTTP noindex`, errors);
    assert(/<title>[^<]+<\/title>/.test(html), `${path} missing title tag`, errors);
    assert(/<meta name="description" content="[^"]+"/.test(html), `${path} missing meta description`, errors);
    assert(/property="og:title"/.test(html), `${path} missing Open Graph title`, errors);
    assert(/property="og:image"/.test(html), `${path} missing Open Graph image`, errors);
    assert(/name="twitter:card"/.test(html), `${path} missing Twitter card`, errors);
    assert(
      jsonLdTypes.some((type) => ["Article", "BlogPosting", "NewsArticle"].includes(type)),
      `${path} missing Article/BlogPosting/NewsArticle schema`,
      errors
    );
    assert(jsonLdTypes.includes("BreadcrumbList"), `${path} missing BreadcrumbList schema`, errors);
    assert(!jsonLdTypes.includes("INVALID_JSON_LD"), `${path} contains invalid JSON-LD`, errors);
    assert(/<h1\b/i.test(html), `${path} missing H1`, errors);
    assert((html.match(/<h1\b/gi) ?? []).length === 1, `${path} must contain exactly one H1`, errors);
    assert(/<img[^>]+alt="[^"]+"/i.test(html) || /<img[^>]+alt='[^']+'/i.test(html), `${path} missing rendered image alt text`, errors);

    for (const href of links) {
      assert(await checkDestination(`${baseUrl}${href}`), `${path} links to broken internal URL or redirect chain ${href}`, errors);
    }
  }

  if (errors.length > 0) {
    console.error(`PRESDA article publishing validation failed against ${baseUrl}:`);
    for (const error of errors) {
      console.error(`- ${error}`);
    }
    process.exit(1);
  }

  console.log(`PRESDA article publishing validation passed against ${baseUrl}.`);
  console.log(`Checked ${articleCanonicals.length} article URLs, canonical host ${canonicalHost}.`);
}

validate().catch((error) => {
  console.error(error);
  process.exit(1);
});
