/**
 * Tiện ích xử lý JWT và kiểm tra hạn phiên đăng nhập
 */

export interface JwtPayload {
  sub?: string
  iat?: number
  exp?: number
  role?: string
  [key: string]: any
}

/**
 * Giải mã phần payload của JWT token mà không cần thư viện ngoài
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
    console.warn('[JWT] Lỗi khi giải mã token:', error)
    return null
  }
}

/**
 * Kiểm tra token đã hết hạn chưa.
 * Trả về true nếu token không tồn tại, sai định dạng hoặc thời điểm exp <= hiện tại.
 */
export function isTokenExpired(token: string | null): boolean {
  if (!token) return true
  const payload = parseJwt(token)
  if (!payload || typeof payload.exp !== 'number') {
    // Không đọc được exp hoặc token không hợp lệ -> coi như hết hạn
    return true
  }
  // exp được tính bằng giây (Unix timestamp), nhân 1000 để so sánh với Date.now() (mili giây)
  return payload.exp * 1000 <= Date.now()
}

/**
 * Xóa sạch thông tin xác thực phiên người dùng
 */
export function clearAuthSession(expiredMessage?: string): void {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  if (expiredMessage) {
    sessionStorage.setItem('auth_expired_reason', expiredMessage)
  }
}
