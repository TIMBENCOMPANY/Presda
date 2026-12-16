// A candidate for review is not sufficient grounds to replace a citation.
function assessResponse(request, result) {
  if (result.error || !result.status) return 'unresolved'
  if (result.status === 404 || result.status === 410) return 'missing'
  if (result.status !== 200) return 'check-access'
  const title = (result.title || '').trim()
  if (/^(?:404\b|error 404\b)|page (?:not found|missing|unavailable)|404 error|does not exist|no longer available|introuvable|página no encontrada|غير موجود/i.test(title)) return 'possible-soft-404'
  if (/just a moment|client challenge|waiting room|access denied|verify you are human|robot check|captcha/i.test(title)) return 'check-access'
  // Some publishers return a challenge document with HTTP 200.
  if (/^(?:site protection - verification required|verificando acceso|güvenlik kontrolü|sorry\s*-\s*not allowed|security check|request (?:blocked|rejected)|checking if you.*real person|making sure you.*not a bot)(?:[.!\s|]|$)/i.test(title)) return 'check-access'
  if (result.final) {
    const from = new URL(request), to = new URL(result.final)
    if (from.pathname.length > 16 && /^\/(?:[a-z]{2}\/?)?$/i.test(to.pathname)) return 'check-landing-page'
  }
  return 'response-received'
}
function report(request, result) {
  const {location,final,...fields} = result
  // Redirect query strings may contain temporary access or queue parameters.
  if (final) {
    const target = new URL(final)
    fields.final = target.origin + target.pathname
  }
  return {...fields, assessment:assessResponse(request,result)}
}
module.exports = {assessResponse,report}
