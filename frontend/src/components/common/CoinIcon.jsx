import { useState } from 'react'
import { Coins } from 'lucide-react'

export default function CoinIcon({ src, symbol, size = 32 }) {
  const [error, setError] = useState(false)

  if (!src || error) {
    return (
      <div
        className="rounded-full bg-bg-hover flex items-center justify-center flex-shrink-0"
        style={{ width: size, height: size }}
      >
        <span className="text-xs font-bold text-gray-400">
          {symbol ? symbol.slice(0, 2).toUpperCase() : <Coins size={size * 0.5} />}
        </span>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={symbol}
      width={size}
      height={size}
      className="rounded-full flex-shrink-0"
      onError={() => setError(true)}
    />
  )
}
