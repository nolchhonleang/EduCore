import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'

type Props = {
  anyOf: string[]
  fallback?: string
}

export function PermissionRoute({ anyOf, fallback = '/app/access-denied' }: Props) {
  const { hasPermission, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <div className="p-8 text-[var(--text-muted)]">Loading…</div>
  }

  const allowed = anyOf.some((code) => hasPermission(code) || hasPermission('SYSTEM_CONFIG'))
  if (!allowed) {
    return <Navigate to={fallback} replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}
