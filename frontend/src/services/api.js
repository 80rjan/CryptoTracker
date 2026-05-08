import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api'

export const client = axios.create({
  baseURL: BASE,
  headers: { 'Content-Type': 'application/json' },
})

// ── Token management ─────────────────────────────────────────────────────────
let _accessToken = null
let _onSessionExpired = null

export function setAccessToken(token) {
  _accessToken = token
}

export function setOnSessionExpired(callback) {
  _onSessionExpired = callback
}

// ── Request interceptor — attach access token ─────────────────────────────────
client.interceptors.request.use(config => {
  if (_accessToken) {
    config.headers.Authorization = `Bearer ${_accessToken}`
  }
  return config
})

// ── Response interceptor — transparent token refresh ─────────────────────────
let _isRefreshing = false
let _refreshQueue = []

client.interceptors.response.use(
  res => res,
  async err => {
    const original = err.config

    // Only attempt refresh on 401, and only once per request
    if (err.response?.status !== 401 || original._retry || original.url?.includes('/auth/')) {
      return Promise.reject(err)
    }

    original._retry = true
    const refreshToken = localStorage.getItem('ct_refresh_token')

    if (!refreshToken) {
      _onSessionExpired?.()
      return Promise.reject(err)
    }

    if (_isRefreshing) {
      // Queue this request until the refresh completes
      return new Promise((resolve, reject) => {
        _refreshQueue.push(token => {
          if (token) {
            original.headers.Authorization = `Bearer ${token}`
            resolve(client(original))
          } else {
            reject(err)
          }
        })
      })
    }

    _isRefreshing = true
    try {
      const { data } = await axios.post(`${BASE}/auth/refresh`, { refreshToken })
      const newToken = data.accessToken
      _accessToken = newToken
      localStorage.setItem('ct_refresh_token', data.refreshToken)

      _refreshQueue.forEach(cb => cb(newToken))
      _refreshQueue = []

      original.headers.Authorization = `Bearer ${newToken}`
      return client(original)
    } catch {
      _refreshQueue.forEach(cb => cb(null))
      _refreshQueue = []
      localStorage.removeItem('ct_refresh_token')
      _onSessionExpired?.()
      return Promise.reject(err)
    } finally {
      _isRefreshing = false
    }
  }
)

// ── Auth ──────────────────────────────────────────────────────────────────────
export const api = {
  register: (data) => client.post('/auth/register', data).then(r => r.data),
  login: (data) => client.post('/auth/login', data).then(r => r.data),
  refresh: (refreshToken) => client.post('/auth/refresh', { refreshToken }).then(r => r.data),
  logout: (refreshToken) => client.post('/auth/logout', { refreshToken }),

  // Transactions
  getTransactions: () => client.get('/transactions').then(r => r.data),
  createTransaction: (data) => client.post('/transactions', data).then(r => r.data),
  updateTransaction: (id, data) => client.put(`/transactions/${id}`, data).then(r => r.data),
  deleteTransaction: (id) => client.delete(`/transactions/${id}`),

  // Portfolio
  getPortfolioSummary: () => client.get('/portfolio/summary').then(r => r.data),

  // Coins
  searchCoins: (q) => client.get(`/coins/search?q=${encodeURIComponent(q)}`).then(r => r.data),
  getMarkets: (page = 1) => client.get(`/coins/markets?page=${page}`).then(r => r.data),
}
