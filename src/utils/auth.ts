/**
 * JWT utilities and session expiration checks
 */

export interface JwtPayload {
  sub?: string
  iat?: number
  exp?: number
  role?: string
  [key: string]: any
}

/**
 * Decode JWT token payload without external libraries
 */
export function parseJwt(token: string | null): JwtPayload | null {
  if (!token || typeof token !== 'string') return null
  try {
    const parts = token.trim().split('.')
    if (parts.length !== 3) return null
    const base64Url = parts[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    return JSON.parse(jsonPayload)
  } catch (error) {
    console.warn('[JWT] Failed to decode token:', error)
    return null
  }
}

/**
 * Check if token is expired.
 * Returns true if missing, malformed, or exp <= current time.
 */
export function isTokenExpired(token: string | null): boolean {
  if (!token) return true
  const payload = parseJwt(token)
  if (!payload || typeof payload.exp !== 'number') {
    // Cannot read exp or invalid token -> treat as expired
    return true
  }
  // exp is in seconds (Unix timestamp); multiply by 1000 to compare with Date.now() (ms)
  return payload.exp * 1000 <= Date.now()
}

/**
 * Clear user session authentication data
 */
export function clearAuthSession(expiredMessage?: string): void {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  if (expiredMessage) {
    sessionStorage.setItem('auth_expired_reason', expiredMessage)
  }
}
