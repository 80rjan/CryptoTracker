import { useState, useEffect, useRef, useCallback } from 'react'
import { X, Search, TrendingUp, TrendingDown, Loader2, ChevronDown } from 'lucide-react'
import { api } from '../../services/api'
import { formatPrice } from '../../utils/formatters'
import CoinIcon from '../common/CoinIcon'
import clsx from 'clsx'

const EXCHANGES = ['Binance', 'Coinbase', 'Kraken', 'Bybit', 'OKX', 'KuCoin', 'Gate.io', 'Huobi', 'Other']

const defaultForm = {
  coinId: '', coinSymbol: '', coinName: '', coinImage: '',
  type: 'BUY', quantity: '', pricePerCoin: '', fees: '',
  exchange: '', notes: '', transactionDate: new Date().toISOString().split('T')[0],
}

export default function TransactionModal({ isOpen, onClose, onSave, editData }) {
  const [form, setForm] = useState(defaultForm)
  const [coinQuery, setCoinQuery] = useState('')
  const [coinResults, setCoinResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})
  const searchTimer = useRef(null)
  const dropdownRef = useRef(null)

  useEffect(() => {
    if (editData) {
      setForm({
        coinId: editData.coinId || '',
        coinSymbol: editData.coinSymbol || '',
        coinName: editData.coinName || '',
        coinImage: editData.coinImage || '',
        type: editData.type || 'BUY',
        quantity: editData.quantity?.toString() || '',
        pricePerCoin: editData.pricePerCoin?.toString() || '',
        fees: editData.fees?.toString() || '',
        exchange: editData.exchange || '',
        notes: editData.notes || '',
        transactionDate: editData.transactionDate || new Date().toISOString().split('T')[0],
      })
      setCoinQuery(editData.coinName || '')
    } else {
      setForm(defaultForm)
      setCoinQuery('')
    }
    setErrors({})
  }, [editData, isOpen])

  useEffect(() => {
    if (!isOpen) return
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [isOpen])

  const searchCoins = useCallback(async (query) => {
    if (query.length < 2) { setCoinResults([]); return }
    setSearching(true)
    try {
      const results = await api.searchCoins(query)
      setCoinResults(results)
      setShowDropdown(true)
    } catch {
      setCoinResults([])
    } finally {
      setSearching(false)
    }
  }, [])

  const handleCoinSearch = (e) => {
    const val = e.target.value
    setCoinQuery(val)
    if (searchTimer.current) clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(() => searchCoins(val), 350)
  }

  const selectCoin = (coin) => {
    setCoinQuery(coin.name)
    setShowDropdown(false)
    setForm(prev => ({
      ...prev,
      coinId: coin.id,
      coinSymbol: coin.symbol,
      coinName: coin.name,
      coinImage: coin.image || '',
      pricePerCoin: coin.currentPrice ? coin.currentPrice.toString() : prev.pricePerCoin,
    }))
  }

  const validate = () => {
    const errs = {}
    if (!form.coinId) errs.coin = 'Please select a coin'
    if (!form.quantity || parseFloat(form.quantity) <= 0) errs.quantity = 'Enter a valid quantity'
    if (!form.pricePerCoin || parseFloat(form.pricePerCoin) <= 0) errs.pricePerCoin = 'Enter a valid price'
    if (!form.transactionDate) errs.transactionDate = 'Pick a date'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      const payload = {
        ...form,
        quantity: parseFloat(form.quantity),
        pricePerCoin: parseFloat(form.pricePerCoin),
        fees: form.fees ? parseFloat(form.fees) : null,
      }
      await onSave(payload, editData?.id)
      onClose()
    } catch {
      // error handled by parent
    } finally {
      setSaving(false)
    }
  }

  const totalValue = form.quantity && form.pricePerCoin
    ? (parseFloat(form.quantity) * parseFloat(form.pricePerCoin)).toFixed(2)
    : null

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-bg-card border border-border rounded-2xl w-full max-w-lg shadow-card-hover animate-slide-up max-h-[90vh] overflow-y-auto">

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div>
            <h2 className="font-semibold text-white text-lg">
              {editData ? 'Edit Transaction' : 'Add Transaction'}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">Track your crypto purchase or sale</p>
          </div>
          <button onClick={onClose} className="btn-ghost p-2 rounded-lg">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">

          {/* Buy / Sell Toggle */}
          <div className="flex rounded-lg bg-bg-secondary p-1 gap-1">
            {['BUY', 'SELL'].map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setForm(p => ({ ...p, type: t }))}
                className={clsx(
                  'flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-semibold transition-all duration-150',
                  form.type === t
                    ? t === 'BUY'
                      ? 'bg-profit/20 text-profit border border-profit/30'
                      : 'bg-loss/20 text-loss border border-loss/30'
                    : 'text-gray-500 hover:text-gray-300'
                )}
              >
                {t === 'BUY' ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                {t}
              </button>
            ))}
          </div>

          {/* Coin Search */}
          <div ref={dropdownRef} className="relative">
            <label className="label">Coin</label>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                className={clsx('input-field pl-9', errors.coin && 'border-loss')}
                placeholder="Search Bitcoin, Ethereum..."
                value={coinQuery}
                onChange={handleCoinSearch}
                onFocus={() => coinResults.length > 0 && setShowDropdown(true)}
                autoComplete="off"
              />
              {searching && <Loader2 size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 animate-spin" />}
              {form.coinId && !searching && (
                <CoinIcon src={form.coinImage} symbol={form.coinSymbol} size={20}
                  className="absolute right-3 top-1/2 -translate-y-1/2" />
              )}
            </div>
            {errors.coin && <p className="text-xs text-loss mt-1">{errors.coin}</p>}

            {showDropdown && coinResults.length > 0 && (
              <ul className="absolute z-50 top-full mt-1 w-full bg-bg-card border border-border rounded-xl shadow-card-hover max-h-52 overflow-y-auto">
                {coinResults.map(coin => (
                  <li key={coin.id}>
                    <button
                      type="button"
                      className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-bg-hover transition-colors text-left"
                      onClick={() => selectCoin(coin)}
                    >
                      <CoinIcon src={coin.image} symbol={coin.symbol} size={28} />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-white truncate">{coin.name}</div>
                        <div className="text-xs text-gray-500">{coin.symbol}</div>
                      </div>
                      {coin.currentPrice && (
                        <div className="text-sm text-gray-300 font-mono">{formatPrice(coin.currentPrice)}</div>
                      )}
                      {coin.marketCapRank && (
                        <div className="text-xs text-gray-600">#{coin.marketCapRank}</div>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Quantity + Price */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Quantity</label>
              <input
                type="number"
                step="any"
                min="0"
                className={clsx('input-field', errors.quantity && 'border-loss')}
                placeholder="0.00"
                value={form.quantity}
                onChange={e => setForm(p => ({ ...p, quantity: e.target.value }))}
              />
              {errors.quantity && <p className="text-xs text-loss mt-1">{errors.quantity}</p>}
            </div>
            <div>
              <label className="label">Price per Coin (USD)</label>
              <input
                type="number"
                step="any"
                min="0"
                className={clsx('input-field', errors.pricePerCoin && 'border-loss')}
                placeholder="0.00"
                value={form.pricePerCoin}
                onChange={e => setForm(p => ({ ...p, pricePerCoin: e.target.value }))}
              />
              {errors.pricePerCoin && <p className="text-xs text-loss mt-1">{errors.pricePerCoin}</p>}
            </div>
          </div>

          {/* Total preview */}
          {totalValue && (
            <div className="bg-bg-secondary rounded-lg px-4 py-3 flex justify-between items-center">
              <span className="text-sm text-gray-400">Total {form.type === 'BUY' ? 'Cost' : 'Proceeds'}</span>
              <span className="text-base font-bold text-white font-mono">${parseFloat(totalValue).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
            </div>
          )}

          {/* Date + Fees */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Date</label>
              <input
                type="date"
                className={clsx('input-field', errors.transactionDate && 'border-loss')}
                value={form.transactionDate}
                max={new Date().toISOString().split('T')[0]}
                onChange={e => setForm(p => ({ ...p, transactionDate: e.target.value }))}
              />
            </div>
            <div>
              <label className="label">Fees (USD) <span className="text-gray-600 font-normal">optional</span></label>
              <input
                type="number"
                step="any"
                min="0"
                className="input-field"
                placeholder="0.00"
                value={form.fees}
                onChange={e => setForm(p => ({ ...p, fees: e.target.value }))}
              />
            </div>
          </div>

          {/* Exchange */}
          <div>
            <label className="label">Exchange <span className="text-gray-600 font-normal">optional</span></label>
            <div className="relative">
              <select
                className="input-field appearance-none pr-8 cursor-pointer"
                value={form.exchange}
                onChange={e => setForm(p => ({ ...p, exchange: e.target.value }))}
              >
                <option value="">Select exchange...</option>
                {EXCHANGES.map(ex => <option key={ex} value={ex}>{ex}</option>)}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="label">Notes <span className="text-gray-600 font-normal">optional</span></label>
            <textarea
              className="input-field resize-none"
              placeholder="Add a note about this transaction..."
              rows={2}
              value={form.notes}
              onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
              maxLength={500}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-lg border border-border text-gray-400 hover:text-white hover:border-border-light transition-all text-sm font-medium">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className={clsx(
                'flex-1 py-2.5 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-all',
                form.type === 'BUY'
                  ? 'bg-profit/20 hover:bg-profit/30 text-profit border border-profit/30'
                  : 'bg-loss/20 hover:bg-loss/30 text-loss border border-loss/30',
                saving && 'opacity-60 cursor-not-allowed'
              )}
            >
              {saving && <Loader2 size={14} className="animate-spin" />}
              {editData ? 'Save Changes' : `Add ${form.type === 'BUY' ? 'Purchase' : 'Sale'}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
