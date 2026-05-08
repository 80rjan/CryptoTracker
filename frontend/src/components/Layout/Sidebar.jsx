import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Wallet, ArrowLeftRight, TrendingUp,
  Zap, ChevronRight, LogOut, User
} from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import clsx from 'clsx'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/portfolio', icon: Wallet, label: 'Portfolio' },
  { to: '/transactions', icon: ArrowLeftRight, label: 'Transactions' },
  { to: '/markets', icon: TrendingUp, label: 'Markets' },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const { user, logout } = useAuth()

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={clsx(
          'hidden md:flex flex-col bg-bg-card border-r border-border transition-all duration-300 ease-in-out flex-shrink-0',
          collapsed ? 'w-16' : 'w-60'
        )}
      >
        {/* Logo */}
        <div className={clsx('flex items-center gap-3 px-4 py-5 border-b border-border', collapsed && 'justify-center px-2')}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent-purple to-accent-blue flex items-center justify-center shadow-glow-purple flex-shrink-0">
            <Zap size={18} className="text-white" />
          </div>
          {!collapsed && (
            <div>
              <div className="font-bold text-white text-sm leading-tight">CryptoTracker</div>
              <div className="text-xs text-gray-500">Portfolio Manager</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 space-y-1 px-2">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                  collapsed && 'justify-center',
                  isActive
                    ? 'bg-accent-glow text-accent-purple-light border border-accent-purple/30'
                    : 'text-gray-400 hover:text-white hover:bg-bg-hover'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} className={isActive ? 'text-accent-purple-light' : ''} />
                  {!collapsed && <span>{label}</span>}
                  {!collapsed && isActive && <ChevronRight size={14} className="ml-auto text-accent-purple/60" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User + Controls */}
        <div className="px-2 pb-4 space-y-1 border-t border-border pt-3">
          {/* User info */}
          {user && !collapsed && (
            <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-bg-hover mb-1">
              <div className="w-7 h-7 rounded-full bg-accent-purple/20 border border-accent-purple/30 flex items-center justify-center flex-shrink-0">
                <User size={13} className="text-accent-purple-light" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-white truncate">{user.username}</p>
                <p className="text-xs text-gray-600 truncate">{user.email}</p>
              </div>
            </div>
          )}

          {/* Logout */}
          <button
            onClick={logout}
            className={clsx(
              'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs text-gray-500',
              'hover:text-loss hover:bg-loss-dim transition-all duration-150',
              collapsed && 'justify-center'
            )}
          >
            <LogOut size={15} />
            {!collapsed && <span>Log out</span>}
          </button>

          {/* Collapse Toggle */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={clsx(
              'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs text-gray-500',
              'hover:text-white hover:bg-bg-hover transition-all duration-150',
              collapsed && 'justify-center'
            )}
          >
            <ChevronRight size={15} className={clsx('transition-transform duration-200', !collapsed && 'rotate-180')} />
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-bg-card border-t border-border flex">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              clsx(
                'flex-1 flex flex-col items-center gap-1 py-2 text-xs font-medium transition-colors',
                isActive ? 'text-accent-purple-light' : 'text-gray-500'
              )
            }
          >
            <Icon size={20} />
            <span>{label}</span>
          </NavLink>
        ))}
        <button
          onClick={logout}
          className="flex-1 flex flex-col items-center gap-1 py-2 text-xs font-medium text-gray-500 hover:text-loss transition-colors"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </nav>
    </>
  )
}
