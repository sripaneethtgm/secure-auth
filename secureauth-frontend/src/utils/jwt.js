export function decodeJwt(token) {
  if (!token || typeof token !== 'string') {
    return null
  }

  const parts = token.split('.')
  if (parts.length < 2) {
    return null
  }

  try {
    const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = payload.padEnd(payload.length + ((4 - (payload.length % 4)) % 4), '=')
    return JSON.parse(atob(padded))
  } catch {
    return null
  }
}

export function isJwtExpired(token) {
  const claims = decodeJwt(token)
  if (!claims?.exp) {
    return false
  }
  return claims.exp * 1000 <= Date.now()
}
