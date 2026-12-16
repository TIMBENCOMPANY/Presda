// Preparation permissions only. Google's supported live AdSense CSP uses
// request-scoped nonces/strict-dynamic; do not mark a domain list as validated.
export function contentSecurityPolicy({ adsensePrepared = false, cmpPrepared = false } = {}) {
  const scripts = ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://www.googletagmanager.com"];
  const connections = ["'self'", "https://vitals.vercel-insights.com", "https://*.vercel-insights.com", "https://*.google-analytics.com", "https://*.analytics.google.com", "https://*.googletagmanager.com"];
  const frames = ["'self'"];
  if (cmpPrepared) {
    scripts.push("https://fundingchoicesmessages.google.com", "https://www.gstatic.com");
    connections.push("https://fundingchoicesmessages.google.com", "https://www.gstatic.com");
    frames.push("https://fundingchoicesmessages.google.com");
  }
  if (adsensePrepared) {
    scripts.push("https://pagead2.googlesyndication.com", "https://tpc.googlesyndication.com", "https://googleads.g.doubleclick.net");
    connections.push("https://pagead2.googlesyndication.com", "https://tpc.googlesyndication.com", "https://googleads.g.doubleclick.net", "https://www.google.com");
    frames.push("https://googleads.g.doubleclick.net", "https://tpc.googlesyndication.com", "https://pagead2.googlesyndication.com");
  }
  return [
    "default-src 'self'", "base-uri 'self'", "object-src 'none'", "frame-ancestors 'none'", "form-action 'self'",
    `script-src ${scripts.join(" ")}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob: https:",
    "font-src 'self' data:", `connect-src ${connections.join(" ")}`, `frame-src ${frames.join(" ")}`,
    "media-src 'self'", "worker-src 'self' blob:", "manifest-src 'self'", "upgrade-insecure-requests"
  ].join("; ");
}

// A locked release must not open extra hosts because of stale host variables.
export function releasePolicy(account, env) {
  const unlocked = account.servingEnabled === true;
  return contentSecurityPolicy({
    adsensePrepared: unlocked && env.ADSENSE_CSP_PREPARED === "true",
    cmpPrepared: unlocked && env.GOOGLE_CMP_ENABLED === "true"
  });
}

// Offline rehearsal only. Never attach this policy to static/cached HTML.
// A serving route must generate a fresh nonce and apply it to every trusted
// script on *the same response*, including Next bootstrap and CMP scripts.
export function nonceRehearsal(nonce) {
  if (!/^[A-Za-z0-9+/_-]{22,}={0,2}$/.test(nonce)) throw new Error("Missing or malformed nonce");
  const base = contentSecurityPolicy({adsensePrepared:true,cmpPrepared:true});
  return base.replace(/script-src [^;]+/, "script-src 'nonce-" + nonce + "' 'strict-dynamic'");
}
