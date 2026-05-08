import { useState, useEffect, useCallback } from 'react'
import { api } from '../services/api'
import { formatCurrency, formatPercent, formatPrice, formatQuantity, isProfitable } from '../utils/formatters'
import { PageLoader } from '../components/common/LoadingSpinner'
import PriceChange from '../components/common/PriceChange'
import CoinIcon from '../components/common/CoinIcon'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, ResponsiveContainer, Legend
} from 'recharts'
import { TrendingUp, Wallet, DollarSign, BarChart2, RefreshCw, Plus, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import clsx from 'clsx'

const CHART_COLORS = ['#7C3AED', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#14B8A6', '#F97316']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-bg-card border border-border rounded-xl p-3 shadow-card-hover">
      <p className="text-xs text-gray-400 mb-1.5">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 text-sm">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-gray-300">{p.name}:</span>
          <span className="font-semibold text-white font-mono">{formatCurrency(p.value)}</span>
        </div>
      ))}
    </div>
  )
}

const PieTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  const d = payload[0]
  return (
    <div className="bg-bg-card border border-border rounded-xl p-3 shadow-card-hover text-sm">
      <p className="font-semibold text-white">{d.name}</p>
      <p className="text-gray-400">{d.payload.symbol}</p>
      <p className="text-white font-mono font-semibold mt-1">{formatCurrency(d.payload.currentValue)}</p>
      <p className="text-gray-400">{d.payload.allocation?.toFixed(1)}%</p>
    </div>
  )
}

export default function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const navigate = useNavigate()

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    else setRefreshing(true)
    try {
      const data = await api.getPortfolioSummary()
      setSummary(data)
    } catch {
      // error silently
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  if (loading) return <PageLoader />

  const hasData = summary?.holdings?.length > 0
  const totalPnlPositive = isProfitable(summary?.totalPnl)
  const dayChangePositive = isProfitable(summary?.dayChange)

  const pieData = summary?.holdings?.slice(0, 7).map(h => ({
    name: h.coinName,
    symbol: h.coinSymbol,
    value: h.allocation,
    currentValue: h.currentValue,
    allocation: h.allocation,
  })) || []

  const historyData = summary?.history || []

  return (
    <div className="p-4 md:p-6 pb-20 md:pb-6 space-y-6 animate-fade-in">

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => load(true)}
            className={clsx('btn-ghost p-2', refreshing && 'animate-spin')}
            disabled={refreshing}
          >
            <RefreshCw size={16} />
          </button>
          <button onClick={() => navigate('/transactions')} className="btn-primary text-sm">
            <Plus size={16} /> Add
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <StatCard
          label="Portfolio Value"
          value={formatCurrency(summary?.totalValue)}
          icon={<Wallet size={18} className="text-accent-purple-light" />}
          iconBg="bg-accent-glow border border-accent-purple/20"
          sub={hasData ? `${summary?.holdings?.length} asset${summary?.holdings?.length !== 1 ? 's' : ''}` : 'No assets'}
        />
        <StatCard
          label="Total P&L"
          value={formatCurrency(summary?.totalPnl)}
          icon={<TrendingUp size={18} className={totalPnlPositive ? 'text-profit' : 'text-loss'} />}
          iconBg={totalPnlPositive ? 'bg-profit-dim border border-profit/20' : 'bg-loss-dim border border-loss/20'}
          change={summary?.totalPnlPercentage}
          valueClass={totalPnlPositive ? 'text-profit' : 'text-loss'}
        />
        <StatCard
          label="24h Change"
          value={formatCurrency(summary?.dayChange)}
          icon={dayChangePositive
            ? <ArrowUpRight size={18} className="text-profit" />
            : <ArrowDownRight size={18} className="text-loss" />}
          iconBg={dayChangePositive ? 'bg-profit-dim border border-profit/20' : 'bg-loss-dim border border-loss/20'}
          change={summary?.dayChangePercentage}
          valueClass={dayChangePositive ? 'text-profit' : 'text-loss'}
        />
        <StatCard
          label="Invested"
          value={formatCurrency(summary?.totalCost)}
          icon={<DollarSign size={18} className="text-blue-400" />}
          iconBg="bg-blue-500/10 border border-blue-500/20"
          sub="Total cost basis"
        />
      </div>

      {/* Charts Row */}
      {hasData && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* Allocation Donut */}
          <div className="card p-5 lg:col-span-2">
            <h3 className="font-semibold text-white mb-4">Allocation</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} strokeWidth={0} />
                  ))}
                </Pie>
                <Tooltip content={<PieTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-2 space-y-1.5">
              {pieData.map((d, i) => (
                <div key={d.name} className="flex items-center gap-2 text-sm">
                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                  <span className="text-gray-300 truncate flex-1">{d.symbol}</span>
                  <span className="text-gray-400 font-mono text-xs">{d.value?.toFixed(1)}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Portfolio History */}
          <div className="card p-5 lg:col-span-3">
            <h3 className="font-semibold text-white mb-4">Investment vs Value</h3>
            {historyData.length > 1 ? (
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={historyData} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
                  <defs>
                    <linearGradient id="gradCost" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1F2340" />
                  <XAxis dataKey="date" tick={{ fill: '#6B7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#6B7280', fontSize: 11 }} axisLine={false} tickLine={false}
                    tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} width={45} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="costBasis" name="Invested" stroke="#3B82F6" strokeWidth={2} fill="url(#gradCost)" />
                  <Area type="monotone" dataKey="currentValue" name="Current Value" stroke="#7C3AED" strokeWidth={2} fill="url(#gradValue)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-gray-600 text-sm">
                Add more transactions to see performance chart
              </div>
            )}
          </div>
        </div>
      )}

      {/* Holdings */}
      {hasData ? (
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-border">
            <h3 className="font-semibold text-white">My Holdings</h3>
            <button onClick={() => navigate('/portfolio')} className="text-sm text-accent-purple-light hover:underline flex items-center gap-1">
              View all <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {['Asset', 'Holdings', 'Avg Buy', 'Current Price', 'Value', 'P&L'].map(h => (
                    <th key={h} className="text-left text-xs text-gray-500 font-medium px-5 py-3 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {summary.holdings.slice(0, 6).map(holding => (
                  <HoldingRow key={holding.coinId} holding={holding} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyState onAdd={() => navigate('/transactions')} />
      )}
    </div>
  )
}

function StatCard({ label, value, icon, iconBg, change, sub, valueClass }) {
  return (
    <div className="card p-4 md:p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="stat-label">{label}</span>
        <div className={clsx('w-8 h-8 rounded-lg flex items-center justify-center', iconBg)}>
          {icon}
        </div>
      </div>
      <div className={clsx('stat-value text-xl', valueClass)}>{value}</div>
      {change !== undefined && change !== null && (
        <PriceChange value={change} size="xs" className="mt-1" />
      )}
      {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
    </div>
  )
}

function HoldingRow({ holding }) {
  const profitable = isProfitable(holding.pnl)
  return (
    <tr className="border-b border-border/50 hover:bg-bg-hover transition-colors">
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <CoinIcon src={holding.coinImage} symbol={holding.coinSymbol} size={32} />
          <div>
            <div className="font-medium text-white text-sm">{holding.coinName}</div>
            <div className="text-xs text-gray-500">{holding.coinSymbol}</div>
          </div>
        </div>
      </td>
      <td className="px-5 py-3.5 font-mono text-sm text-gray-300 whitespace-nowrap">
        {holding.totalQuantity}
      </td>
      <td className="px-5 py-3.5 font-mono text-sm text-gray-300 whitespace-nowrap">
        {formatPrice(holding.averageBuyPrice)}
      </td>
      <td className="px-5 py-3.5 whitespace-nowrap">
        <div className="font-mono text-sm text-white">{formatPrice(holding.currentPrice)}</div>
        <PriceChange value={holding.priceChange24h} size="xs" />
      </td>
      <td className="px-5 py-3.5 font-mono text-sm text-white whitespace-nowrap">
        {formatCurrency(holding.currentValue)}
      </td>
      <td className="px-5 py-3.5 whitespace-nowrap">
        <div className={clsx('font-mono text-sm font-semibold', profitable ? 'text-profit' : 'text-loss')}>
          {profitable ? '+' : ''}{formatCurrency(holding.pnl)}
        </div>
        <PriceChange value={holding.pnlPercentage} size="xs" />
      </td>
    </tr>
  )
}

function EmptyState({ onAdd }) {
  return (
    <div className="card p-12 text-center">
      <div className="w-16 h-16 rounded-2xl bg-accent-glow border border-accent-purple/20 flex items-center justify-center mx-auto mb-4">
        <BarChart2 size={28} className="text-accent-purple-light" />
      </div>
      <h3 className="text-lg font-semibold text-white mb-2">No holdings yet</h3>
      <p className="text-gray-500 text-sm mb-6 max-w-xs mx-auto">
        Start tracking your crypto portfolio by adding your first transaction.
      </p>
      <button onClick={onAdd} className="btn-primary mx-auto">
        <Plus size={16} /> Add First Transaction
      </button>
    </div>
  )
}
