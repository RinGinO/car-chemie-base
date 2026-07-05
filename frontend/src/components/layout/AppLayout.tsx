import { Bell, Gauge, LayoutDashboard, LogOut, Moon, Package, Sun, Users } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'

import { ACCENTS, useTheme } from '@/app/ThemeContext'
import { useAuth } from '@/app/AuthContext'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { LowStockLoginNotice } from '@/components/layout/LowStockLoginNotice'

const navItems = [
  { to: '/', label: 'Дашборд', icon: LayoutDashboard, end: true },
  { to: '/products', label: 'Товары', icon: Package },
  { to: '/notifications', label: 'Уведомления', icon: Bell },
  { to: '/stats', label: 'Статистика', icon: LayoutDashboard },
]

export function AppLayout() {
  const { user, logout } = useAuth()
  const { theme, toggleTheme, accent, setAccent } = useTheme()

  const items = user?.role === 'admin' ? [...navItems, { to: '/users', label: 'Пользователи', icon: Users }] : navItems

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <LowStockLoginNotice />

      {/* Sidebar (desktop) */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:border-r md:border-border md:bg-card md:p-4">
        <div className="mb-8 flex items-center gap-2 px-2">
          <Gauge className="h-5 w-5 text-primary" strokeWidth={2.5} />
          <span className="font-display text-lg font-semibold uppercase tracking-wide">Автохимия</span>
        </div>
        <nav className="flex flex-1 flex-col gap-0.5">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'relative flex items-center gap-3 rounded-sm py-2 pl-4 pr-3 text-sm font-medium uppercase tracking-wide transition-colors',
                  isActive
                    ? 'bg-primary/10 text-primary before:absolute before:inset-y-1 before:left-0 before:w-1 before:rounded-full before:bg-primary'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                )
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex flex-col gap-3 border-t border-border pt-4">
          <div className="flex items-center gap-1.5 px-1">
            {ACCENTS.map((a) => (
              <button
                key={a.value}
                type="button"
                aria-label={`Акцент: ${a.label}`}
                title={a.label}
                onClick={() => setAccent(a.value)}
                className={cn(
                  'h-5 w-5 rounded-full border-2 transition-transform hover:scale-110',
                  accent === a.value ? 'border-foreground' : 'border-transparent',
                )}
                style={{ backgroundColor: a.swatch }}
              />
            ))}
          </div>
          <div className="px-3 font-mono text-xs text-muted-foreground">{user?.username}</div>
          <Button variant="ghost" size="sm" onClick={toggleTheme} className="justify-start">
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            Тема
          </Button>
          <Button variant="ghost" size="sm" onClick={logout} className="justify-start text-destructive">
            <LogOut className="h-4 w-4" />
            Выйти
          </Button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="flex items-center justify-between border-b border-border bg-card p-4 md:hidden">
        <div className="flex items-center gap-2">
          <Gauge className="h-5 w-5 text-primary" strokeWidth={2.5} />
          <span className="font-display text-lg font-semibold uppercase tracking-wide">Автохимия</span>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={toggleTheme}>
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button variant="ghost" size="icon" onClick={logout}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 pb-20 md:p-6 md:pb-6">
        <Outlet />
      </main>

      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-10 flex border-t border-border bg-card md:hidden">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'flex flex-1 flex-col items-center gap-1 py-2 text-[10px] font-medium uppercase tracking-wide',
                isActive ? 'text-primary' : 'text-muted-foreground',
              )
            }
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
