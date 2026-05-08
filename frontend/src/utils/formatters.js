export function formatCurrency(value, decimals = 2) {
  if (value === null || value === undefined) return '$0.00'
  const num = parseFloat(value)
  if (isNaN(num)) return '$0.00'

  if (Math.abs(num) >= 1e9) return `$${(num / 1e9).toFixed(2)}B`
  if (Math.abs(num) >= 1e6) return `$${(num / 1e6).toFixed(2)}M`
  if (Math.abs(num) >= 1e3) return `$${num.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`

  return `$${num.toFixed(Math.max(decimals, num < 1 ? 4 : 2))}`
}

export function formatPrice(value) {
  if (value === null || value === undefined) return '$0.00'
  const num = parseFloat(value)
  if (isNaN(num)) return '$0.00'
  if (num < 0.01) return `$${num.toFixed(6)}`
  if (num < 1) return `$${num.toFixed(4)}`
  if (num < 100) return `$${num.toFixed(2)}`
  return `$${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function formatPercent(value, showSign = true) {
  if (value === null || value === undefined) return '0.00%'
  const num = parseFloat(value)
  if (isNaN(num)) return '0.00%'
  const sign = showSign && num > 0 ? '+' : ''
  return `${sign}${num.toFixed(2)}%`
}

export function formatQuantity(value) {
  if (value === null || value === undefined) return '0'
  const num = parseFloat(value)
  if (isNaN(num)) return '0'
  if (num < 0.001) return num.toFixed(8)
  if (num < 1) return num.toFixed(4)
  if (num < 100) return num.toFixed(4)
  return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function formatLargeNumber(value) {
  if (!value) return '0'
  const num = parseFloat(value)
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`
  if (num >= 1e3) return `$${(num / 1e3).toFixed(2)}K`
  return `$${num.toFixed(2)}`
}

export function isProfitable(value) {
  return parseFloat(value) > 0
}
