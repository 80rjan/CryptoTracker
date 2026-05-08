import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { api, setAccessToken, setOnSessionExpired } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // null = loading, false = unauthenticated, true = authenticated
  const [status, setStatus] = useState(null)
  const onExpiredRef = useRef(null)

  // Called on mount: try to restore session from stored refresh token
  useEffect(() => {
    const rt = localStorage.getItem('ct_refresh_token')
    if (!rt) {
      setStatus(false)
      return
    }

    api.refresh(rt)
      .then(data => {
        setAccessToken(data.accessToken)
        setUser({ email: data.email, username: data.username })
        localStorage.setItem('ct_refresh_token', data.refreshToken)
        setStatus(true)
      })
      .catch(() => {
        localStorage.removeItem('ct_refresh_token')
        setStatus(false)
      })
  }, [])

  // Wire the axios interceptor to call our logout when refresh fails
  useEffect(() => {
    onExpiredRef.current = () => {
      setUser(null)
      setAccessToken(null)
      setStatus(false)
    }
    setOnSessionExpired(() => onExpiredRef.current?.())
  }, [])

  const login = useCallback(async (email, password) => {
    const data = await api.login({ email, password })
    setAccessToken(data.accessToken)
    localStorage.setItem('ct_refresh_token', data.refreshToken)
    setUser({ email: data.email, username: data.username })
    setStatus(true)
    return data
  }, [])

  const register = useCallback(async (username, email, password) => {
    const data = await api.register({ username, email, password })
    setAccessToken(data.accessToken)
    localStorage.setItem('ct_refresh_token', data.refreshToken)
    setUser({ email: data.email, username: data.username })
    setStatus(true)
    return data
  }, [])

  const logout = useCallback(async () => {
    const rt = localStorage.getItem('ct_refresh_token')
    if (rt) {
      try { await api.logout(rt) } catch { /* ignore */ }
    }
    localStorage.removeItem('ct_refresh_token')
    setAccessToken(null)
    setUser(null)
    setStatus(false)
  }, [])

  return (
    <AuthContext.Provider value={{ user, status, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
