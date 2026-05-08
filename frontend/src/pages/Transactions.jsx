import { useState, useEffect, useCallback } from 'react'
import { api } from '../services/api'
import { formatCurrency, formatPrice, formatQuantity, isProfitable } from '../utils/formatters'
import { PageLoader } from '../components/common/LoadingSpinner'
import CoinIcon from '../components/common/CoinIcon'
import TransactionModal from '../components/Transactions/TransactionModal'
import {
  Plus, Search, Filter, Edit2, Trash2, TrendingUp, TrendingDown,
  AlertCircle, ArrowUpDown, X
} from 'lucide-react'
import { format } from 'date-fns'
import clsx from 'clsx'

export default function Transactions() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editData, setEditData] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('ALL')
  const [sortBy, setSortBy] = useState('date_desc')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await api.getTransactions()
      setTransactions(data)
    } catch {
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleSave = async (data, id) => {
    if (id) {
      await api.updateTransaction(id, data)
    } else {
      await api.createTransaction(data)
    }
    await load()
  }

  const handleDelete = async (id) => {
    await api.deleteTransaction(id)
    setDeleteConfirm(null)
    await load()
  }

  const handleEdit = (tx) => {
    setEditData(tx)
    setModalOpen(true)
  }

  const handleAdd = () => {
    setEditData(null)
    setModalOpen(true)
  }

  const filtered = transactions
    .filter(tx => {
      const q = search.toLowerCase()
      const matchSearch = !q || tx.coinName?.toLowerCase().includes(q) || tx.coinSymbol?.toLowerCase().includes(q)
      const matchType = typeFilter === 'ALL' || tx.type === typeFilter
      return matchSearch && matchType
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'date_desc': return new Date(b.transactionDate) - new Date(a.transactionDate)
        case 'date_asc': return new Date(a.transactionDate) - new Date(b.transactionDate)
        case 'value_desc': return parseFloat(b.totalValue) - parseFloat(a.totalValue)
        case 'value_asc': return parseFloat(a.totalValue) - parseFloat(b.totalValue)
        default: return 0
      }
    })

  const totalBought = transactions.filter(t => t.type === 'BUY').reduce((s, t) => s + parseFloat(t.totalValue || 0), 0)
  const totalSold = transactions.filter(t => t.type === 'SELL').reduce((s, t) => s + parseFloat(t.totalValue || 0), 0)

  if (loading) return <PageLoader />

  return (
    <div className="p-4 md:p-6 pb-20 md:pb-6 space-y-5 animate-fade-in">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-white">Transactions</h1>
          <p className="text-sm text-gray-500 mt-0.5">{transactions.length} total transactions</p>
        </div>
        <button onClick={handleAdd} className="btn-primary text-sm">
          <Plus size={16} /> Add Transaction
        </button>
      </div>

      {/* Summary row */}
      {transactions.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <div className="card p-3 md:p-4">
            <p className="stat-label mb-1">Total Bought</p>
            <p className="font-bold text-white font-mono text-lg">{formatCurrency(totalBought)}</p>
            <p className="text-xs text-gray-500">{transactions.filter(t => t.type === 'BUY').length} buys</p>
          </div>
          <div className="card p-3 md:p-4">
            <p className="stat-label mb-1">Total Sold</p>
            <p className="font-bold text-white font-mono text-lg">{formatCurrency(totalSold)}</p>
            <p className="text-xs text-gray-500">{transactions.filter(t => t.type === 'SELL').length} sells</p>
          </div>
          <div className="card p-3 md:p-4">
            <p className="stat-label mb-1">Net Invested</p>
            <p className={clsx('font-bold font-mono text-lg', isProfitable(totalBought - totalSold) ? 'text-profit' : 'text-loss')}>
              {formatCurrency(totalBought - totalSold)}
            </p>
            <p className="text-xs text-gray-500">after sales</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            className="input-field pl-9 pr-9"
            placeholder="Search by coin name or symbol..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex gap-2">
          {/* Type filter */}
          <div className="flex bg-bg-secondary rounded-lg p-1 gap-1">
            {['ALL', 'BUY', 'SELL'].map(t => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={clsx(
                  'px-3 py-1 rounded-md text-xs font-semibold transition-all',
                  typeFilter === t
                    ? t === 'BUY' ? 'bg-profit-dim text-profit'
                      : t === 'SELL' ? 'bg-loss-dim text-loss'
                        : 'bg-bg-hover text-white'
                    : 'text-gray-500 hover:text-gray-300'
                )}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Sort */}
          <select
            className="input-field text-xs py-1.5 px-3 w-auto cursor-pointer"
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
          >
            <option value="date_desc">Newest first</option>
            <option value="date_asc">Oldest first</option>
            <option value="value_desc">Highest value</option>
            <option value="value_asc">Lowest value</option>
          </select>
        </div>
      </div>

      {/* Table / List */}
      {filtered.length > 0 ? (
        <>
          {/* Desktop table */}
          <div className="card overflow-hidden hidden md:block">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {['Date', 'Type', 'Asset', 'Quantity', 'Price', 'Total', 'Exchange', 'Notes', ''].map(h => (
                    <th key={h} className="text-left text-xs text-gray-500 font-medium px-4 py-3 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(tx => (
                  <TransactionRow key={tx.id} tx={tx} onEdit={handleEdit} onDelete={() => setDeleteConfirm(tx.id)} />
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {filtered.map(tx => (
              <TransactionCard key={tx.id} tx={tx} onEdit={handleEdit} onDelete={() => setDeleteConfirm(tx.id)} />
            ))}
          </div>
        </>
      ) : (
        <div className="card p-12 text-center">
          {transactions.length === 0 ? (
            <>
              <div className="w-12 h-12 rounded-xl bg-bg-hover flex items-center justify-center mx-auto mb-3">
                <ArrowUpDown size={20} className="text-gray-500" />
              </div>
              <p className="text-white font-medium mb-1">No transactions yet</p>
              <p className="text-gray-500 text-sm mb-4">Start building your portfolio by adding your first transaction.</p>
              <button onClick={handleAdd} className="btn-primary mx-auto">
                <Plus size={16} /> Add Transaction
              </button>
            </>
          ) : (
            <>
              <p className="text-gray-500">No transactions match your filters.</p>
              <button onClick={() => { setSearch(''); setTypeFilter('ALL') }} className="text-accent-purple-light text-sm mt-2 hover:underline">Clear filters</button>
            </>
          )}
        </div>
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setDeleteConfirm(null)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative card p-6 w-full max-w-sm animate-slide-up text-center">
            <div className="w-12 h-12 rounded-full bg-loss-dim flex items-center justify-center mx-auto mb-3">
              <AlertCircle size={22} className="text-loss" />
            </div>
            <h3 className="font-semibold text-white mb-1">Delete Transaction</h3>
            <p className="text-sm text-gray-400 mb-5">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2 rounded-lg border border-border text-gray-400 hover:text-white transition-colors text-sm">
                Cancel
              </button>
              <button onClick={() => handleDelete(deleteConfirm)} className="flex-1 py-2 rounded-lg bg-loss-dim border border-loss/30 text-loss hover:bg-loss/30 transition-colors text-sm font-semibold">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditData(null) }}
        onSave={handleSave}
        editData={editData}
      />
    </div>
  )
}

function TransactionRow({ tx, onEdit, onDelete }) {
  const isBuy = tx.type === 'BUY'
  return (
    <tr className="border-b border-border/50 hover:bg-bg-hover transition-colors group">
      <td className="px-4 py-3 text-sm text-gray-400 whitespace-nowrap">
        {format(new Date(tx.transactionDate), 'MMM d, yyyy')}
      </td>
      <td className="px-4 py-3">
        <span className={clsx('inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full',
          isBuy ? 'bg-profit-dim text-profit' : 'bg-loss-dim text-loss')}>
          {isBuy ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
          {tx.type}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <CoinIcon src={tx.coinImage} symbol={tx.coinSymbol} size={24} />
          <div>
            <div className="text-sm font-medium text-white">{tx.coinName}</div>
            <div className="text-xs text-gray-500">{tx.coinSymbol}</div>
          </div>
        </div>
      </td>
      <td className="px-4 py-3 font-mono text-sm text-gray-300 whitespace-nowrap">{formatQuantity(tx.quantity)}</td>
      <td className="px-4 py-3 font-mono text-sm text-gray-300 whitespace-nowrap">{formatPrice(tx.pricePerCoin)}</td>
      <td className="px-4 py-3 font-mono text-sm text-white font-semibold whitespace-nowrap">{formatCurrency(tx.totalValue)}</td>
      <td className="px-4 py-3 text-xs text-gray-500">{tx.exchange || '—'}</td>
      <td className="px-4 py-3 text-xs text-gray-500 max-w-24 truncate">{tx.notes || '—'}</td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => onEdit(tx)} className="btn-ghost p-1.5 rounded-md">
            <Edit2 size={14} />
          </button>
          <button onClick={onDelete} className="btn-danger p-1.5 rounded-md">
            <Trash2 size={14} />
          </button>
        </div>
      </td>
    </tr>
  )
}

function TransactionCard({ tx, onEdit, onDelete }) {
  const isBuy = tx.type === 'BUY'
  return (
    <div className="card p-4">
      <div className="flex items-start gap-3">
        <CoinIcon src={tx.coinImage} symbol={tx.coinSymbol} size={36} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-0.5">
            <div className="flex items-center gap-2">
              <span className="font-medium text-white text-sm">{tx.coinName}</span>
              <span className={clsx('text-xs font-semibold px-1.5 py-0.5 rounded',
                isBuy ? 'bg-profit-dim text-profit' : 'bg-loss-dim text-loss')}>
                {tx.type}
              </span>
            </div>
            <div className="flex gap-1">
              <button onClick={() => onEdit(tx)} className="btn-ghost p-1 rounded">
                <Edit2 size={13} />
              </button>
              <button onClick={onDelete} className="btn-danger p-1 rounded">
                <Trash2 size={13} />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs mt-2">
            <div>
              <p className="text-gray-500">Qty</p>
              <p className="text-gray-200 font-mono">{formatQuantity(tx.quantity)}</p>
            </div>
            <div>
              <p className="text-gray-500">Price</p>
              <p className="text-gray-200 font-mono">{formatPrice(tx.pricePerCoin)}</p>
            </div>
            <div>
              <p className="text-gray-500">Total</p>
              <p className="text-white font-semibold font-mono">{formatCurrency(tx.totalValue)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-2 text-xs text-gray-600">
            <span>{format(new Date(tx.transactionDate), 'MMM d, yyyy')}</span>
            {tx.exchange && <><span>·</span><span>{tx.exchange}</span></>}
          </div>
        </div>
      </div>
    </div>
  )
}
