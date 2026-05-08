import { useState, useEffect, useCallback } from 'react'
import { api } from '../services/api'
import { formatCurrency, formatPrice, formatQuantity, formatPercent, isProfitable } from '../utils/formatters'
import { PageLoader } from '../components/common/LoadingSpinner'
import PriceChange from '../components/common/PriceChange'
import CoinIcon from '../components/common/CoinIcon'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { RefreshCw, TrendingUp, TrendingDown, Layers, ArrowUpRight, Plus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import TransactionModal from '../components/Transactions/TransactionModal'
import clsx from 'clsx'

const CHART_COLORS = ['#7C3AED', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#14B8A6', '#F97316']

export default function Portfolio() {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const navigate = useNavigate()

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    else setRefreshing(true)
    try {
      const data = await api.getPortfolioSummary()
      setSummary(data)
    } catch {
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleSaveTransaction = async (data) => {
    await api.createTransaction(data)
    load(true)
  }

  if (loading) return <PageLoader />

  const hasData = summary?.holdings?.length > 0
  const totalPnlPositive = isProfitable(summary?.totalPnl)

  const pieData = summary?.holdings?.map((h, i) => ({
    name: h.coinSymbol,
    fullName: h.coinName,
    value: parseFloat(h.currentValue) || 0,
    allocation: h.allocation,
    color: CHART_COLORS[i % CHART_COLORS.length],
  })) || []

  return (
    <div className="p-4 md:p-6 pb-20 md:pb-6 space-y-6 animate-fade-in">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-white">Portfolio</h1>
          <p className="text-sm text-gray-500 mt-0.5">Your complete holdings breakdown</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => load(true)} className={clsx('btn-ghost p-2', refreshing && 'animate-spin')} disabled={refreshing}>
            <RefreshCw size={16} />
          </button>
          <button onClick={() => setModalOpen(true)} className="btn-primary text-sm">
            <Plus size={16} /> Add
          </button>
        </div>
      </div>

      {hasData ? (
        <>
          {/* Summary Banner */}
          <div className="card p-5 bg-gradient-card">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="stat-label mb-1">Total Value</p>
                <p className="text-2xl font-bold text-white font-mono">{formatCurrency(summary.totalValue)}</p>
              </div>
              <div>
                <p className="stat-label mb-1">Invested</p>
                <p className="text-xl font-semibold text-gray-300 font-mono">{formatCurrency(summary.totalCost)}</p>
              </div>
              <div>
                <p className="stat-label mb-1">Total P&L</p>
                <p className={clsx('text-xl font-bold font-mono', totalPnlPositive ? 'text-profit' : 'text-loss')}>
                  {totalPnlPositive ? '+' : ''}{formatCurrency(summary.totalPnl)}
                </p>
                <PriceChange value={summary.totalPnlPercentage} size="xs" />
              </div>
              <div>
                <p className="stat-label mb-1">24h Change</p>
                <p className={clsx('text-xl font-bold font-mono', isProfitable(summary.dayChange) ? 'text-profit' : 'text-loss')}>
                  {isProfitable(summary.dayChange) ? '+' : ''}{formatCurrency(summary.dayChange)}
                </p>
                <PriceChange value={summary.dayChangePercentage} size="xs" />
              </div>
            </div>
          </div>

          {/* Allocation + Holdings */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
            {/* Donut */}
            <div className="card p-5">
              <h3 className="font-semibold text-white mb-4">Allocation</h3>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={2} dataKey="value">
                    {pieData.map((d, i) => (
                      <Cell key={i} fill={d.color} strokeWidth={0} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => formatCurrency(v)} />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-3 grid grid-cols-2 gap-1.5">
                {pieData.map(d => (
                  <div key={d.name} className="flex items-center gap-1.5 text-xs">
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: d.color }} />
                    <span className="text-gray-400 truncate">{d.name}</span>
                    <span className="text-gray-500 ml-auto">{d.allocation?.toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Holdings Cards */}
            <div className="xl:col-span-2 space-y-3">
              {summary.holdings.map((holding, i) => (
                <HoldingCard key={holding.coinId} holding={holding} color={CHART_COLORS[i % CHART_COLORS.length]} />
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-accent-glow border border-accent-purple/20 flex items-center justify-center mx-auto mb-4">
            <Layers size={28} className="text-accent-purple-light" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">Portfolio is empty</h3>
          <p className="text-gray-500 text-sm mb-6">Add your first transaction to start tracking your crypto portfolio.</p>
          <button onClick={() => setModalOpen(true)} className="btn-primary mx-auto">
            <Plus size={16} /> Add Transaction
          </button>
        </div>
      )}

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveTransaction}
      />
    </div>
  )
}

function HoldingCard({ holding, color }) {
  const profitable = isProfitable(holding.pnl)

  return (
    <div className="card-hover p-4 md:p-5">
      <div className="flex items-start gap-3">
        <CoinIcon src={holding.coinImage} symbol={holding.coinSymbol} size={40} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-semibold text-white">{holding.coinName}</span>
              <span className="text-gray-500 text-sm ml-1.5">{holding.coinSymbol}</span>
            </div>
            <div className="text-right">
              <div className="font-bold text-white font-mono">{formatCurrency(holding.currentValue)}</div>
              <div className={clsx('text-sm font-semibold font-mono', profitable ? 'text-profit' : 'text-loss')}>
                {profitable ? '+' : ''}{formatCurrency(holding.pnl)}
              </div>
            </div>
          </div>

          {/* Progress bar allocation */}
          <div className="mt-3 mb-3">
            <div className="h-1 bg-bg-secondary rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(holding.allocation, 100)}%`, background: color }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-2 text-xs">
            <div>
              <p className="text-gray-500">Holdings</p>
              <p className="text-gray-200 font-mono font-medium">{formatQuantity(holding.totalQuantity)} {holding.coinSymbol}</p>
            </div>
            <div>
              <p className="text-gray-500">Avg Buy Price</p>
              <p className="text-gray-200 font-mono font-medium">{formatPrice(holding.averageBuyPrice)}</p>
            </div>
            <div>
              <p className="text-gray-500">Current Price</p>
              <div className="flex items-center gap-1">
                <p className="text-gray-200 font-mono font-medium">{formatPrice(holding.currentPrice)}</p>
              </div>
              <PriceChange value={holding.priceChange24h} size="xs" showIcon={false} />
            </div>
            <div>
              <p className="text-gray-500">Return</p>
              <p className={clsx('font-mono font-semibold', profitable ? 'text-profit' : 'text-loss')}>
                {formatPercent(holding.pnlPercentage)}
              </p>
            </div>
          </div>

          <div className="mt-2 flex items-center gap-3 text-xs text-gray-600">
            <span>{holding.transactionCount} transaction{holding.transactionCount !== 1 ? 's' : ''}</span>
            <span>·</span>
            <span>{holding.allocation?.toFixed(1)}% of portfolio</span>
          </div>
        </div>
      </div>
    </div>
  )
}
