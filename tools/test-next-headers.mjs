import assert from 'node:assert/strict'
import { releasePolicy } from '../config/content-security-policy.mjs'
process.env.ADSENSE_CSP_PREPARED = 'true'
process.env.GOOGLE_CMP_ENABLED = 'true'
const { default: config } = await import('../next.config.mjs')
const rules = await config.headers()
const all = rules.find(rule => rule.source === '/:path*')
const policy = all.headers.find(h => h.key === 'Content-Security-Policy').value
assert.equal(policy, releasePolicy({ servingEnabled: false }, {}))
assert.doesNotMatch(policy, /googlesyndication|doubleclick|fundingchoices/)
assert.ok(!all.headers.some(h => h.key.toLowerCase() === 'x-robots-tag'))
console.log('PASS Next configuration loads with the locked CSP and no global robots override')
