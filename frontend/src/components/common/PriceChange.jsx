import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { formatPercent } from '../../utils/formatters'
import clsx from 'clsx'

export default function PriceChange({ value, showIcon = true, size = 'sm', className = '' }) {
  const num = parseFloat(value) || 0
  const isUp = num > 0
  const isDown = num < 0

  const textColor = isUp ? 'text-profit' : isDown ? 'text-loss' : 'text-gray-400'
  const Icon = isUp ? TrendingUp : isDown ? TrendingDown : Minus

  const sizes = {
    xs: 'text-xs',
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  }

  return (
    <span className={clsx('flex items-center gap-1 font-medium', textColor, sizes[size], className)}>
      {showIcon && <Icon size={size === 'xs' ? 10 : size === 'sm' ? 12 : 14} />}
      {formatPercent(value)}
    </span>
  )
}
