import { useState, useEffect, useCallback, useRef } from 'react'
import { api } from '../services/api'
import { formatPrice, formatLargeNumber, formatPercent, formatQuantity } from '../utils/formatters'
import { PageLoader } from '../components/common/LoadingSpinner'
import PriceChange from '../components/common/PriceChange'
import CoinIcon from '../components/common/CoinIcon'
import TransactionModal from '../components/Transactions/TransactionModal'
import { Search, RefreshCw, TrendingUp, X, Plus } from 'lucide-react'
import clsx from 'clsx'

export default function Markets() {
  const [coins, setCoins] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedCoin, setSelectedCoin] = useState(null)

  const load = useCallback(async (silent = false, p = 1) => {
    if (p === 1) {
      if (!silent) setLoading(true)
      else setRefreshing(true)
    } else {
      setLoadingMore(true)
    }
    try {
      const data = await api.getMarkets(p)
      if (p === 1) {
        setCoins(data)
      } else {
        setCoins(prev => [...prev, ...data])
      }
      setHasMore(data.length >= 50)
    } catch {
    } finally {
      setLoading(false)
      setRefreshing(false)
      setLoadingMore(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const loadMore = () => {
    const next = page + 1
    setPage(next)
    load(false, next)
  }

  const filtered = coins.filter(c => {
    const q = search.toLowerCase()
    return !q || c.name?.toLowerCase().includes(q) || c.symbol?.toLowerCase().includes(q)
  })

  const handleQuickBuy = (coin) => {
    setSelectedCoin(coin)
    setModalOpen(true)
  }

  const handleSaveTransaction = async (data) => {
    await api.createTransaction(data)
  }

  if (loading) return <PageLoader />

  return (
    <div className="p-4 md:p-6 pb-20 md:pb-6 space-y-5 animate-fade-in">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-white">Markets</h1>
          <p className="text-sm text-gray-500 mt-0.5">Live prices • Updated every 2 minutes</p>
        </div>
        <button onClick={() => load(true)} className={clsx('btn-ghost p-2', refreshing && 'animate-spin')} disabled={refreshing}>
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          className="input-field pl-9 pr-9"
          placeholder="Search coins..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {search && (
          <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
            <X size={14} />
          </button>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3 w-10">#</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">Name</th>
                <th className="text-right text-xs text-gray-500 font-medium px-4 py-3 whitespace-nowrap">Price</th>
                <th className="text-right text-xs text-gray-500 font-medium px-4 py-3 whitespace-nowrap">24h Change</th>
                <th className="text-right text-xs text-gray-500 font-medium px-4 py-3 whitespace-nowrap hidden md:table-cell">Market Cap</th>
                <th className="text-right text-xs text-gray-500 font-medium px-4 py-3 whitespace-nowrap hidden lg:table-cell">Volume (24h)</th>
                <th className="text-right text-xs text-gray-500 font-medium px-4 py-3 whitespace-nowrap hidden lg:table-cell">24h High/Low</th>
                <th className="px-4 py-3 w-12"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(coin => (
                <MarketRow key={coin.id} coin={coin} onBuy={handleQuickBuy} />
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="py-12 text-center text-gray-500 text-sm">
            No coins match "{search}"
          </div>
        )}
      </div>

      {/* Load more */}
      {!search && hasMore && (
        <div className="text-center">
          <button
            onClick={loadMore}
            disabled={loadingMore}
            className="btn-ghost border border-border px-6 py-2 text-sm rounded-lg"
          >
            {loadingMore ? 'Loading...' : 'Load more coins'}
          </button>
        </div>
      )}

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setSelectedCoin(null) }}
        onSave={handleSaveTransaction}
        editData={selectedCoin ? {
          coinId: selectedCoin.id,
          coinSymbol: selectedCoin.symbol,
          coinName: selectedCoin.name,
          coinImage: selectedCoin.image,
          type: 'BUY',
          pricePerCoin: selectedCoin.currentPrice,
        } : null}
      />
    </div>
  )
}

function MarketRow({ coin, onBuy }) {
  const isUp = (coin.priceChange24h || 0) >= 0

  return (
    <tr className="border-b border-border/50 hover:bg-bg-hover transition-colors group">
      <td className="px-4 py-3 text-sm text-gray-600 font-mono">{coin.marketCapRank}</td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2.5">
          <CoinIcon src={coin.image} symbol={coin.symbol} size={32} />
          <div>
            <div className="font-medium text-white text-sm">{coin.name}</div>
            <div className="text-xs text-gray-500">{coin.symbol}</div>
          </div>
        </div>
      </td>
      <td className="px-4 py-3 text-right">
        <span className="font-mono text-sm font-semibold text-white">{formatPrice(coin.currentPrice)}</span>
      </td>
      <td className="px-4 py-3 text-right">
        <PriceChange value={coin.priceChange24h} size="sm" />
      </td>
      <td className="px-4 py-3 text-right hidden md:table-cell">
        <span className="text-sm text-gray-300">{formatLargeNumber(coin.marketCap)}</span>
      </td>
      <td className="px-4 py-3 text-right hidden lg:table-cell">
        <span className="text-sm text-gray-300">{formatLargeNumber(coin.volume24h)}</span>
      </td>
      <td className="px-4 py-3 text-right hidden lg:table-cell">
        <div className="text-xs text-gray-400">
          <span className="text-profit">{formatPrice(coin.high24h)}</span>
          <span className="text-gray-600 mx-1">/</span>
          <span className="text-loss">{formatPrice(coin.low24h)}</span>
        </div>
      </td>
      <td className="px-4 py-3">
        <button
          onClick={() => onBuy(coin)}
          className="opacity-0 group-hover:opacity-100 transition-opacity btn-ghost p-1.5 rounded-md text-accent-purple-light"
          title="Quick buy"
        >
          <Plus size={15} />
        </button>
      </td>
    </tr>
  )
}
