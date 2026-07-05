import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

import { fetchMe, login as loginRequest } from '@/entities/auth'
import type { User } from '@/entities/types'
import { tokenStorage } from '@/lib/tokenStorage'

interface AuthContextValue {
  user: User | null
  isLoading: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const token = tokenStorage.getAccessToken()
    if (!token) {
      setIsLoading(false)
      return
    }

    fetchMe()
      .then(setUser)
      .catch(() => tokenStorage.clear())
      .finally(() => setIsLoading(false))
  }, [])

  async function login(username: string, password: string) {
    const tokens = await loginRequest(username, password)
    tokenStorage.setTokens(tokens.access_token, tokens.refresh_token)
    const me = await fetchMe()
    setUser(me)
  }

  function logout() {
    tokenStorage.clear()
    sessionStorage.removeItem('low_stock_notice_shown')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
