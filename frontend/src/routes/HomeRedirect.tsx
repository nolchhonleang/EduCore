import { Navigate } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'

/**
 * Land every user on My Workspace first so role journeys are visible.
 * Specialized dashboards remain one click away from the workspace shortcuts.
 */
export function HomeRedirect() {
  const { loading } = useAuth()

  if (loading) {
    return <div className="p-8 text-[var(--text-muted)]">Loading…</div>
  }

  return <Navigate to="/app/workspace" replace />
}
