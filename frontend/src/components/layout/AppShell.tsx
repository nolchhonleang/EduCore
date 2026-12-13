import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Activity,
  BookOpen,
  Building2,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Compass,
  FileCheck2,
  FileText,
  GraduationCap,
  Headphones,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Sun,
  UserRoundCog,
  Users,
  UsersRound,
  Wallet,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { Button } from '@/components/ui/Button'
import { UserAvatar } from '@/components/ui/UserAvatar'
import { CommandPalette } from '@/components/ux/CommandPalette'
import { cn } from '@/lib/utils'

type NavItem = {
  to: string
  labelKey: string
  icon: typeof LayoutDashboard
  permissions: string[] | null
  studentOnly?: boolean
  lecturerOnly?: boolean
  accent?: string
}

type NavGroup = {
  id: string
  labelKey: string
  items: NavItem[]
}

const navGroups: NavGroup[] = [
  {
    id: 'overview',
    labelKey: 'navOverview',
    items: [
      { to: '/app/workspace', labelKey: 'myWorkspace', icon: Compass, permissions: null, accent: '#38bdf8' },
      { to: '/app/dashboard', labelKey: 'dashboard', icon: LayoutDashboard, permissions: ['REPORT_EXECUTIVE', 'REPORT_ACADEMIC', 'REPORT_FINANCE'], accent: '#2f74ef' },
      { to: '/app/settings', labelKey: 'accountSettings', icon: Settings, permissions: null, accent: '#94a3b8' },
      { to: '/app/my-profile', labelKey: 'studentPortal', icon: Users, permissions: ['STUDENT_SELF'], studentOnly: true, accent: '#0f766e' },
      { to: '/app/lecturer-workspace', labelKey: 'lecturerWorkspace', icon: BookOpen, permissions: ['LECTURER_SELF', 'LECTURER_READ'], lecturerOnly: true, accent: '#5593f7' },
    ],
  },
  {
    id: 'academic',
    labelKey: 'navAcademic',
    items: [
      { to: '/app/admissions', labelKey: 'admissions', icon: ClipboardList, permissions: ['ADMISSION_READ', 'ADMISSION_WRITE'], accent: '#5593f7' },
      { to: '/app/students', labelKey: 'students', icon: Users, permissions: ['STUDENT_READ', 'STUDENT_WRITE'], accent: '#2f74ef' },
      { to: '/app/faculties', labelKey: 'faculties', icon: Building2, permissions: ['STUDENT_READ', 'STUDENT_SELF', 'LECTURER_READ', 'LECTURER_SELF', 'REPORT_ACADEMIC', 'FACULTY_MANAGE', 'PROGRAM_MANAGE'], accent: '#94a3b8' },
      { to: '/app/programs', labelKey: 'programs', icon: GraduationCap, permissions: ['STUDENT_READ', 'STUDENT_SELF', 'LECTURER_READ', 'LECTURER_SELF', 'REPORT_ACADEMIC', 'FACULTY_MANAGE', 'PROGRAM_MANAGE'], accent: '#0f766e' },
      { to: '/app/lecturers', labelKey: 'lecturers', icon: BookOpen, permissions: ['LECTURER_READ', 'LECTURER_WRITE'], accent: '#38bdf8' },
      { to: '/app/courses', labelKey: 'courses', icon: BookOpen, permissions: ['COURSE_MANAGE', 'ENROLLMENT_MANAGE', 'REPORT_ACADEMIC', 'LECTURER_READ', 'STUDENT_READ', 'STUDENT_SELF'], accent: '#2f74ef' },
      { to: '/app/enrollment', labelKey: 'enrollment', icon: UsersRound, permissions: ['ENROLLMENT_MANAGE', 'ENROLLMENT_SELF', 'STUDENT_READ', 'LECTURER_READ', 'REPORT_ACADEMIC'], accent: '#0f766e' },
      { to: '/app/timetable', labelKey: 'timetable', icon: CalendarDays, permissions: ['COURSE_MANAGE', 'ENROLLMENT_MANAGE', 'ENROLLMENT_SELF', 'LECTURER_SELF', 'STUDENT_SELF'], accent: '#5593f7' },
      { to: '/app/attendance', labelKey: 'attendance', icon: ClipboardCheck, permissions: ['ATTENDANCE_MANAGE', 'ATTENDANCE_SELF', 'LECTURER_READ', 'LECTURER_SELF', 'REPORT_ACADEMIC'], accent: '#38bdf8' },
      { to: '/app/grades', labelKey: 'grades', icon: GraduationCap, permissions: ['GRADE_SUBMIT', 'GRADE_APPROVE', 'GRADE_SELF', 'LECTURER_READ', 'LECTURER_SELF', 'REPORT_ACADEMIC'], accent: '#1f5fdb' },
    ],
  },
  {
    id: 'services',
    labelKey: 'navServices',
    items: [
      { to: '/app/finance', labelKey: 'finance', icon: Wallet, permissions: ['FINANCE_MANAGE', 'FINANCE_SELF', 'REPORT_FINANCE'], accent: '#0f766e' },
      { to: '/app/library', labelKey: 'library', icon: Library, permissions: ['LIBRARY_MANAGE', 'LIBRARY_SELF'], accent: '#2f74ef' },
      { to: '/app/documents', labelKey: 'documents', icon: FileText, permissions: ['DOCUMENT_MANAGE', 'DOCUMENT_SELF', 'AUDIT_READ'], accent: '#94a3b8' },
      { to: '/app/helpdesk', labelKey: 'helpdesk', icon: Headphones, permissions: ['HELPDESK_MANAGE', 'HELPDESK_SELF'], accent: '#38bdf8' },
      { to: '/app/hr', labelKey: 'hr', icon: UserRoundCog, permissions: ['HR_MANAGE', 'REPORT_EXECUTIVE'], accent: '#5593f7' },
    ],
  },
  {
    id: 'governance',
    labelKey: 'navGovernance',
    items: [
      { to: '/app/data-quality', labelKey: 'dataQuality', icon: FileCheck2, permissions: ['DATA_QUALITY_READ', 'DATA_QUALITY_MANAGE', 'AUDIT_READ'], accent: '#94a3b8' },
      { to: '/app/activity', labelKey: 'activityFeed', icon: Activity, permissions: ['AUDIT_READ', 'SYSTEM_CONFIG', 'REPORT_EXECUTIVE'], accent: '#2f74ef' },
    ],
  },
]

const crumbLabelKeys: Record<string, string> = {
  workspace: 'myWorkspace',
  dashboard: 'dashboard',
  settings: 'accountSettings',
  students: 'students',
  faculties: 'faculties',
  programs: 'programs',
  lecturers: 'lecturers',
  finance: 'finance',
  library: 'library',
  documents: 'documents',
  'data-quality': 'dataQuality',
  'my-profile': 'studentPortal',
  'lecturer-workspace': 'lecturerWorkspace',
  admissions: 'admissions',
  activity: 'activityFeed',
  courses: 'courses',
  enrollment: 'enrollment',
  timetable: 'timetable',
  attendance: 'attendance',
  grades: 'grades',
  helpdesk: 'helpdesk',
  hr: 'hr',
  'access-denied': 'accessDenied',
}

export function AppShell() {
  const { t, i18n } = useTranslation()
  const { user, logout, hasPermission, hasRole } = useAuth()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isDesktop, setIsDesktop] = useState(() => (typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true))
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('educore_sidebar') === 'collapsed')
  const [dark, setDark] = useState(() => localStorage.getItem('educore_theme') === 'dark')
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [navFilter, setNavFilter] = useState('')
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('educore_nav_groups_v2') ?? '{}') as Record<string, boolean>
      return { overview: true, academic: false, services: false, governance: false, ...saved }
    } catch {
      return { overview: true, academic: false, services: false, governance: false }
    }
  })

  // Mobile drawer always uses the full labels; desktop can collapse.
  const railCollapsed = isDesktop && collapsed

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const apply = () => {
      const desktop = mq.matches
      setIsDesktop(desktop)
      if (desktop) setSidebarOpen(false)
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [])

  useEffect(() => {
    setSidebarOpen(false)
  }, [location.pathname])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('educore_theme', dark ? 'dark' : 'light')
  }, [dark])

  useEffect(() => {
    const lang = i18n.language?.startsWith('km') ? 'km' : 'en'
    document.documentElement.lang = lang
    document.documentElement.classList.toggle('lang-km', lang === 'km')
  }, [i18n.language])

  useEffect(() => {
    localStorage.setItem('educore_sidebar', collapsed ? 'collapsed' : 'expanded')
  }, [collapsed])

  useEffect(() => {
    localStorage.setItem('educore_nav_groups_v2', JSON.stringify(openGroups))
  }, [openGroups])

  useEffect(() => {
    if (!sidebarOpen || isDesktop) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [sidebarOpen, isDesktop])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen(true)
      }
      if (e.key === 'Escape' && sidebarOpen) setSidebarOpen(false)
    }
    const onOpenSearch = () => setPaletteOpen(true)
    window.addEventListener('keydown', onKey)
    window.addEventListener('educore:open-search', onOpenSearch)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('educore:open-search', onOpenSearch)
    }
  }, [sidebarOpen])

  const groups = useMemo(
    () =>
      navGroups
        .map((group) => ({
          ...group,
          items: group.items.filter((item) => {
            if (item.studentOnly) return hasRole('STUDENT')
            if (item.lecturerOnly) return hasRole('LECTURER')
            if (!item.permissions) return true
            return item.permissions.some((p) => hasPermission(p)) || hasPermission('SYSTEM_CONFIG')
          }),
        }))
        .filter((group) => group.items.length > 0),
    [hasPermission, hasRole],
  )

  const filteredGroups = useMemo(() => {
    const q = navFilter.trim().toLowerCase()
    if (!q) return groups
    return groups
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => t(item.labelKey).toLowerCase().includes(q) || t(group.labelKey).toLowerCase().includes(q)),
      }))
      .filter((group) => group.items.length > 0)
  }, [groups, navFilter, t])

  useEffect(() => {
    const activeGroup = groups.find((g) => g.items.some((item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)))
    if (activeGroup) {
      setOpenGroups((prev) => ({ ...prev, [activeGroup.id]: true }))
    }
  }, [location.pathname, groups])

  useEffect(() => {
    if (navFilter.trim()) {
      setOpenGroups((prev) => {
        const next = { ...prev }
        for (const g of filteredGroups) next[g.id] = true
        return next
      })
    }
  }, [navFilter, filteredGroups])

  const crumbs = useMemo(() => {
    const parts = location.pathname.split('/').filter(Boolean)
    if (parts[0] !== 'app') return []
    return parts.slice(1)
  }, [location.pathname])

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !(prev[id] ?? true) }))
  }

  return (
    <div
      className={cn(
        'min-h-screen overflow-x-hidden lg:grid',
        railCollapsed ? 'lg:grid-cols-[84px_1fr]' : 'lg:grid-cols-[276px_1fr]',
      )}
    >
      <div
        className={cn(
          'fixed inset-0 z-40 bg-slate-950/55 transition-opacity duration-300 lg:hidden',
          sidebarOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={() => setSidebarOpen(false)}
        aria-hidden
      />

      <aside
        className={cn(
          'sidebar-shell fixed inset-y-0 left-0 z-50 flex w-[min(18.5rem,calc(100vw-2.75rem))] flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] text-[var(--sidebar-text)] transition-transform duration-300 lg:static lg:w-auto lg:translate-x-0 lg:pt-0 lg:pb-0',
          railCollapsed && 'lg:w-[84px]',
          !railCollapsed && 'lg:w-[276px]',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className={cn('relative z-10 border-b border-[var(--sidebar-border)] px-3.5 py-4', railCollapsed && 'lg:px-2')}>
          <div className={cn('flex items-center gap-2', railCollapsed && 'lg:justify-center')}>
            <Link to="/app/workspace" className="min-w-0" onClick={() => setSidebarOpen(false)} aria-label={t('brand')}>
              <BrandLogo showWordmark={!railCollapsed} compact={railCollapsed} subtitle={t('campusOs')} />
            </Link>
            <button
              className="ml-auto rounded-xl border border-white/10 bg-white/5 p-2.5 text-[var(--sidebar-muted)] transition hover:bg-white/10 hover:text-white lg:hidden"
              onClick={() => setSidebarOpen(false)}
              aria-label={t('close')}
            >
              <X size={18} />
            </button>
          </div>

          {!railCollapsed && (
            <label className="relative mt-3.5 block">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--sidebar-muted)]" size={14} />
              <input
                value={navFilter}
                onChange={(e) => setNavFilter(e.target.value)}
                placeholder={t('filterMenu')}
                className="h-10 w-full rounded-xl border border-white/10 bg-white/[0.07] pl-9 pr-3 text-[13px] text-white placeholder:text-[var(--sidebar-muted)] outline-none transition focus:border-sky-400/40 focus:bg-white/[0.1] focus:ring-2 focus:ring-sky-400/20"
              />
            </label>
          )}
        </div>

        <nav className="sidebar-scroll relative z-10 flex-1 space-y-2 overflow-y-auto overscroll-contain px-2.5 py-3" aria-label="Main">
          {filteredGroups.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-[var(--sidebar-muted)]">{t('noMenuMatches')}</p>
          ) : (
            filteredGroups.map((group) => {
              const isOpen = railCollapsed || !!navFilter.trim() || (openGroups[group.id] ?? group.id === 'overview')
              const activeInGroup = group.items.some((item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`))
              return (
                <div key={group.id} className="rounded-2xl bg-white/[0.025] p-1.5 ring-1 ring-white/[0.04]">
                  {!railCollapsed && (
                    <button
                      type="button"
                      onClick={() => toggleGroup(group.id)}
                      className={cn(
                        'mb-1 flex min-h-10 w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left transition',
                        activeInGroup ? 'bg-white/[0.07]' : 'hover:bg-white/[0.05]',
                      )}
                      aria-expanded={isOpen}
                    >
                      <span
                        className={cn(
                          'text-[11px] font-bold tracking-[0.04em]',
                          activeInGroup ? 'text-sky-200' : 'text-[#b7c4d8]',
                        )}
                      >
                        {t(group.labelKey)}
                      </span>
                      <span className="ml-auto rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-[#c5d0e0]">
                        {group.items.length}
                      </span>
                      <ChevronDown
                        size={14}
                        className={cn('text-[var(--sidebar-muted)] transition-transform duration-200', isOpen ? 'rotate-0' : '-rotate-90')}
                      />
                    </button>
                  )}
                  <div className={cn('space-y-0.5', !isOpen && 'hidden')}>
                    {group.items.map((item) => {
                      const Icon = item.icon
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          title={t(item.labelKey)}
                          onClick={() => setSidebarOpen(false)}
                          className={({ isActive }) =>
                            cn(
                              'nav-item-liquid group relative flex min-h-11 items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-semibold tracking-[-0.01em] transition-colors duration-150',
                              railCollapsed && 'lg:justify-center lg:px-2 lg:py-2.5',
                              isActive
                                ? 'nav-active-pill bg-[var(--sidebar-active)] text-white'
                                : 'text-[#dce5f2] hover:bg-[var(--sidebar-hover)] hover:text-white',
                            )
                          }
                        >
                          {({ isActive }) => (
                            <>
                              {isActive && (
                                <span
                                  className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-sky-300"
                                  aria-hidden
                                />
                              )}
                              <span
                                className={cn(
                                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] transition-colors duration-150',
                                  isActive
                                    ? 'bg-white/15 text-sky-100'
                                    : 'bg-white/[0.05] text-[#a9b8cd] group-hover:bg-white/10 group-hover:text-white',
                                )}
                              >
                                <Icon size={16} strokeWidth={isActive ? 2.35 : 1.9} />
                              </span>
                              {!railCollapsed && <span className="truncate leading-snug">{t(item.labelKey)}</span>}
                            </>
                          )}
                        </NavLink>
                      )
                    })}
                  </div>
                </div>
              )
            })
          )}
        </nav>

        <div className="relative z-10 border-t border-[var(--sidebar-border)] p-2.5">
          {!railCollapsed && (
            <Link
              to="/app/settings"
              onClick={() => setSidebarOpen(false)}
              className="mb-2 flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.06] px-2.5 py-2 transition hover:bg-white/[0.1]"
            >
              <UserAvatar user={user} size="sm" />
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-white">{user?.displayName}</div>
                <div className="truncate text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--sidebar-muted)]">
                  {user?.roles?.[0]?.replaceAll('_', ' ')}
                </div>
              </div>
              <Settings size={14} className="ml-auto shrink-0 text-[var(--sidebar-muted)]" />
            </Link>
          )}
          <div className={cn('flex gap-1.5', railCollapsed && 'lg:flex-col lg:items-center')}>
            <Button
              variant="ghost"
              size={railCollapsed ? 'icon' : 'sm'}
              className="hidden text-[#c5d0e0] hover:bg-white/10 hover:text-white lg:inline-flex"
              onClick={() => setCollapsed((v) => !v)}
              aria-label={railCollapsed ? t('expandSidebar') : t('collapse')}
            >
              {railCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
              {!railCollapsed && t('collapse')}
            </Button>
            <Button
              variant="ghost"
              size={railCollapsed ? 'icon' : 'sm'}
              className="min-h-10 flex-1 text-[#c5d0e0] hover:bg-white/10 hover:text-white lg:flex-none"
              onClick={() => void logout()}
              aria-label={t('logout')}
            >
              <LogOut size={16} />
              {!railCollapsed && t('logout')}
            </Button>
          </div>
        </div>
      </aside>

      <div className="app-canvas relative min-w-0">
        <header className="header-glass sticky top-0 z-30">
          <div className="flex h-[var(--header-h)] items-center gap-2 px-3 sm:gap-3 sm:px-4 md:px-6">
            <button
              className="shrink-0 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated-solid)] p-2.5 transition hover:bg-[var(--bg-muted)] lg:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label={t('openMenu')}
            >
              <Menu size={18} />
            </button>

            <div className="relative hidden min-w-0 flex-1 md:block">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={16} />
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                className="search-glass flex h-10 w-full max-w-xl items-center rounded-[14px] pl-10 pr-16 text-left text-sm text-[var(--text-muted)]"
              >
                {t('searchAnything')}
              </button>
              <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-[var(--border)] bg-[var(--bg-muted)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--text-muted)]">
                Ctrl K
              </kbd>
            </div>

            <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="rounded-xl border border-transparent hover:border-[var(--border)] hover:bg-[var(--bg-muted)] md:hidden"
                onClick={() => setPaletteOpen(true)}
                aria-label={t('searchAnything')}
              >
                <Search size={16} />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="rounded-xl border border-transparent px-2.5 hover:border-[var(--border)] hover:bg-[var(--bg-muted)]"
                onClick={() => {
                  const next = i18n.language?.startsWith('km') ? 'en' : 'km'
                  void i18n.changeLanguage(next)
                  localStorage.setItem('educore_locale', next)
                }}
              >
                {i18n.language?.startsWith('km') ? 'EN' : 'ខ្មែរ'}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-xl border border-transparent hover:border-[var(--border)] hover:bg-[var(--bg-muted)]"
                onClick={() => setDark((v) => !v)}
                aria-label={t('theme')}
              >
                {dark ? <Sun size={16} /> : <Moon size={16} />}
              </Button>
              <Link
                to="/app/settings"
                className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated-solid)] p-1 pr-1 sm:gap-2.5 sm:px-2.5 sm:py-1.5"
                title={t('accountSettings')}
              >
                <UserAvatar user={user} size="sm" />
                <div className="hidden min-w-0 pr-0.5 sm:block">
                  <div className="max-w-[7.5rem] truncate text-xs font-bold leading-tight tracking-[-0.01em] md:max-w-[10rem]">
                    {user?.displayName}
                  </div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    {user?.roles?.[0]?.replaceAll('_', ' ')}
                  </div>
                </div>
              </Link>
            </div>
          </div>

          {crumbs.length > 0 && (
            <nav
              className="flex items-center gap-1 overflow-x-auto overscroll-x-contain border-t border-[var(--border)] px-3 py-2 text-xs text-[var(--text-muted)] whitespace-nowrap sm:px-4 md:px-6"
              aria-label="Breadcrumb"
            >
              <Link to="/app/workspace" className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-[var(--text)] hover:text-brand-700">
                <BrandLogo showWordmark={false} size={18} className="!gap-0" markClassName="!drop-shadow-none" />
                <span className="hidden xs:inline sm:inline">{t('brand')}</span>
              </Link>
              {crumbs.map((crumb, index) => {
                const path = `/app/${crumbs.slice(0, index + 1).join('/')}`
                const label = crumbLabelKeys[crumb] ? t(crumbLabelKeys[crumb]) : crumb.replaceAll('-', ' ')
                const isLast = index === crumbs.length - 1
                return (
                  <span key={crumb} className="inline-flex shrink-0 items-center gap-1">
                    <ChevronRight size={12} aria-hidden />
                    {isLast ? (
                      <span className="font-semibold text-[var(--text)]">{label}</span>
                    ) : (
                      <Link to={path} className="font-semibold text-[var(--text-muted)] hover:text-brand-700">
                        {label}
                      </Link>
                    )}
                  </span>
                )
              })}
            </nav>
          )}
        </header>

        <main className="relative mx-auto w-full max-w-[1600px] px-3 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-4 sm:py-5 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  )
}
