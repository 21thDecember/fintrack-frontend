/**
 * Format currency in Vietnamese Dong (VND)
 * Example: 1000000 -> "1.000.000 ₫"
 */
export function formatCurrency(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || isNaN(amount) || amount === 0 || Object.is(amount, -0)) {
    return '0 ₫'
  }
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0
  }).format(amount)
}

/**
 * Format currency with + or - sign
 * Returns "0 ₫" when value is 0 instead of "-0 ₫" or "+0 ₫"
 */
export function formatSignedCurrency(amount: number | null | undefined, isPositive = true): string {
  if (!amount || isNaN(amount) || amount === 0) {
    return '0 ₫'
  }
  const formatted = formatCurrency(Math.abs(amount))
  return isPositive ? `+${formatted}` : `-${formatted}`
}

/**
 * Format number with thousand separators (without currency symbol)
 * Example: 1000000 -> "1.000.000"
 */
export function formatNumber(num: number | null | undefined): string {
  if (num === null || num === undefined || isNaN(num)) {
    return '0'
  }
  return new Intl.NumberFormat('vi-VN', {
    maximumFractionDigits: 0
  }).format(num)
}

/**
 * Parse currency input string into an integer
 * Example: "1.000.000 ₫" or "1000000" -> 1000000
 */
export function parseCurrency(input: string | number): number {
  if (typeof input === 'number') return Math.round(input)
  if (!input) return 0
  const cleanStr = input.toString().replace(/[^0-9-]/g, '')
  const val = parseInt(cleanStr, 10)
  return isNaN(val) ? 0 : val
}

/**
 * Format compact currency for charts and narrow screens
 * Example: 1,500,000 -> "1.5M", 10,000,000,000 -> "10B"
 */
export function formatCompactCurrency(amount: number): string {
  if (!amount || isNaN(amount)) return '0 ₫'
  const abs = Math.abs(amount)
  const sign = amount < 0 ? '-' : ''
  if (abs >= 1_000_000_000) {
    return `${sign}${(abs / 1_000_000_000).toFixed(1).replace('.0', '')}B`
  }
  if (abs >= 1_000_000) {
    return `${sign}${(abs / 1_000_000).toFixed(1).replace('.0', '')}M`
  }
  if (abs >= 1_000) {
    return `${sign}${(abs / 1_000).toFixed(0)}k`
  }
  return `${sign}${abs} ₫`
}
