import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import {
  BookOpen,
  Building2,
  ClipboardList,
  Compass,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Library,
  Search,
  Settings,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import { api, type ApiResponse } from '@/lib/api'
import { useAuth } from '@/auth/AuthContext'
import { cn } from '@/lib/utils'

type SearchHit = {
  type: string
  id: string
  title: string
  subtitle?: string
  href: string
  badge?: string
}

type SearchResponse = {
  query: string
  results: SearchHit[]
  total: number
}

const icons: Record<string, typeof Users> = {
  STUDENT: Users,
  FACULTY: Building2,
  PROGRAM: GraduationCap,
  DOCUMENT: FileText,
}

type QuickLink = {
  id: string
  titleKey: string
  subtitleKey: string
  href: string
  icon: typeof Users
  show: boolean
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { hasPermission, hasRole } = useAuth()
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)

  const search = useQuery({
    queryKey: ['global-search', q],
    enabled: open && q.trim().length >= 2,
    queryFn: async () => (await api.get<ApiResponse<SearchResponse>>('/api/v1/search', { params: { q: q.trim(), limit: 10 } })).data.data,
  })

  const quickLinks = useMemo<QuickLink[]>(
    () =>
      [
        { id: 'workspace', titleKey: 'myWorkspace', subtitleKey: 'quickLinkWorkspaceHint', href: '/app/workspace', icon: Compass, show: true },
        { id: 'settings', titleKey: 'accountSettings', subtitleKey: 'accountSettingsHint', href: '/app/settings', icon: Settings, show: true },
        { id: 'dashboard', titleKey: 'dashboard', subtitleKey: 'quickLinkDashboardHint', href: '/app/dashboard', icon: LayoutDashboard, show: hasPermission('REPORT_EXECUTIVE') || hasPermission('REPORT_ACADEMIC') || hasPermission('REPORT_FINANCE') || hasPermission('SYSTEM_CONFIG') },
        { id: 'students', titleKey: 'students', subtitleKey: 'quickLinkStudentsHint', href: '/app/students', icon: Users, show: hasPermission('STUDENT_READ') || hasPermission('SYSTEM_CONFIG') },
        { id: 'admissions', titleKey: 'admissions', subtitleKey: 'quickLinkAdmissionsHint', href: '/app/admissions', icon: ClipboardList, show: hasPermission('ADMISSION_READ') || hasPermission('ADMISSION_WRITE') || hasPermission('SYSTEM_CONFIG') },
        { id: 'courses', titleKey: 'courses', subtitleKey: 'quickLinkCoursesHint', href: '/app/courses', icon: BookOpen, show: hasPermission('COURSE_MANAGE') || hasPermission('REPORT_ACADEMIC') || hasPermission('SYSTEM_CONFIG') || hasRole('STUDENT') || hasRole('LECTURER') },
        { id: 'finance', titleKey: 'finance', subtitleKey: 'quickLinkFinanceHint', href: '/app/finance', icon: Wallet, show: hasPermission('FINANCE_MANAGE') || hasPermission('FINANCE_SELF') || hasPermission('REPORT_FINANCE') || hasPermission('SYSTEM_CONFIG') },
        { id: 'library', titleKey: 'library', subtitleKey: 'libraryLiveHint', href: '/app/library', icon: Library, show: hasPermission('LIBRARY_MANAGE') || hasPermission('LIBRARY_SELF') || hasPermission('SYSTEM_CONFIG') },
        { id: 'profile', titleKey: 'studentPortal', subtitleKey: 'studentPortalHint', href: '/app/my-profile', icon: Users, show: hasRole('STUDENT') },
      ].filter((item) => item.show),
    [hasPermission, hasRole],
  )

  const results = search.data?.results ?? []
  const browsing = q.trim().length < 2
  const listLength = browsing ? quickLinks.length : results.length

  useEffect(() => {
    if (!open) {
      setQ('')
      setActive(0)
    }
  }, [open])

  useEffect(() => {
    setActive(0)
  }, [q])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActive((v) => Math.min(v + 1, Math.max(listLength - 1, 0)))
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActive((v) => Math.max(v - 1, 0))
      }
      if (e.key === 'Enter') {
        e.preventDefault()
        if (browsing && quickLinks[active]) {
          navigate(quickLinks[active].href)
          onClose()
        } else if (results[active]) {
          navigate(results[active].href)
          onClose()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, results, active, navigate, onClose, browsing, quickLinks, listLength])

  const hint = useMemo(() => {
    if (browsing) return t('quickLinksHint')
    if (search.isFetching) return t('loading')
    if (results.length === 0) return t('noResults')
    return t('searchResultCount', { count: results.length })
  }, [browsing, search.isFetching, results.length, t])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-950/50 px-0 pt-[env(safe-area-inset-top)] sm:items-start sm:px-4 sm:pt-[12vh]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-t-2xl border border-[var(--border)] bg-[var(--bg-elevated-solid)] shadow-[var(--shadow-lg)] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={t('commandPalette')}
      >
        <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3">
          <Search size={18} className="text-[var(--text-muted)]" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('searchAnything')}
            className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-[var(--text-muted)]"
          />
          <button type="button" className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-muted)]" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>
        <div className="max-h-[min(70vh,32rem)] overflow-y-auto overscroll-contain p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:max-h-[55vh]">
          <div className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--text-muted)]">{hint}</div>

          {browsing &&
            quickLinks.map((link, index) => {
              const Icon = link.icon
              return (
                <button
                  key={link.id}
                  type="button"
                  className={cn(
                    'flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition',
                    index === active ? 'bg-brand-50 text-brand-900 dark:bg-brand-950 dark:text-brand-100' : 'hover:bg-[var(--bg-muted)]',
                  )}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => {
                    navigate(link.href)
                    onClose()
                  }}
                >
                  <div className="mt-0.5 rounded-lg bg-[var(--bg-muted)] p-1.5 text-[var(--text-muted)]">
                    <Icon size={15} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold tracking-[-0.01em]">{t(link.titleKey)}</div>
                    <div className="truncate text-xs text-[var(--text-muted)]">{t(link.subtitleKey)}</div>
                  </div>
                  <div className="shrink-0 text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--text-muted)]">{t('open')}</div>
                </button>
              )
            })}

          {!browsing &&
            results.map((hit, index) => {
              const Icon = icons[hit.type] ?? Search
              return (
                <button
                  key={`${hit.type}-${hit.id}`}
                  type="button"
                  className={cn(
                    'flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition',
                    index === active ? 'bg-brand-50 text-brand-900 dark:bg-brand-950 dark:text-brand-100' : 'hover:bg-[var(--bg-muted)]',
                  )}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => {
                    navigate(hit.href)
                    onClose()
                  }}
                >
                  <div className="mt-0.5 rounded-lg bg-[var(--bg-muted)] p-1.5 text-[var(--text-muted)]">
                    <Icon size={15} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold tracking-[-0.01em]">{hit.title}</div>
                    <div className="truncate text-xs text-[var(--text-muted)]">{hit.subtitle}</div>
                  </div>
                  <div className="shrink-0 text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--text-muted)]">{hit.type}</div>
                </button>
              )
            })}
        </div>
        <div className="border-t border-[var(--border)] px-4 py-2 text-[11px] text-[var(--text-muted)]">
          <kbd className="rounded border border-[var(--border)] px-1">↑↓</kbd> {t('navigateHint')} · <kbd className="rounded border border-[var(--border)] px-1">Enter</kbd> {t('open')} · <kbd className="rounded border border-[var(--border)] px-1">Esc</kbd> {t('close')}
        </div>
      </div>
    </div>
  )
}
