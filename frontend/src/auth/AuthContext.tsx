import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import i18n from '@/i18n'
import { api, type ApiResponse } from '@/lib/api'
import type { LoginResponse, UserMe } from '@/types/auth'

function applyUserLocale(user: UserMe | null) {
  if (!user?.locale) return
  const next = user.locale.startsWith('km') ? 'km' : 'en'
  if (i18n.language !== next) {
    void i18n.changeLanguage(next)
  }
  localStorage.setItem('educore_locale', next)
}

type AuthContextValue = {
  user: UserMe | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  hasPermission: (code: string) => boolean
  hasRole: (code: string) => boolean
  refreshMe: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserMe | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshMe = useCallback(async () => {
    const token = localStorage.getItem('educore_access_token')
    if (!token) {
      setUser(null)
      setLoading(false)
      return
    }
    try {
      const { data } = await api.get<ApiResponse<UserMe>>('/api/v1/auth/me')
      setUser(data.data)
      // Do not override an in-session language choice from the header switcher.
      // Profile locale is applied on login; account settings persist it permanently.
    } catch {
      setUser(null)
      localStorage.removeItem('educore_access_token')
      localStorage.removeItem('educore_refresh_token')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refreshMe()
  }, [refreshMe])

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await api.post<ApiResponse<LoginResponse>>('/api/v1/auth/login', { email, password })
    localStorage.setItem('educore_access_token', data.data.accessToken)
    localStorage.setItem('educore_refresh_token', data.data.refreshToken)
    setUser(data.data.user)
    applyUserLocale(data.data.user)
  }, [])

  const logout = useCallback(async () => {
    const refreshToken = localStorage.getItem('educore_refresh_token')
    try {
      await api.post('/api/v1/auth/logout', { refreshToken })
    } catch {
      // ignore
    }
    localStorage.removeItem('educore_access_token')
    localStorage.removeItem('educore_refresh_token')
    setUser(null)
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    login,
    logout,
    refreshMe,
    hasPermission: (code) => !!user?.permissions.includes(code),
    hasRole: (code) => !!user?.roles.includes(code),
  }), [user, loading, login, logout, refreshMe])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
