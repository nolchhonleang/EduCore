import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ClipboardList,
  Compass,
  Headphones,
  LayoutDashboard,
  Library,
  Search,
  Settings,
  UserRoundCog,
  Users,
  Wallet,
} from 'lucide-react'
import { useAuth } from '@/auth/AuthContext'
import { PageHeader } from '@/components/ui/PageHeader'
import { Panel } from '@/components/ui/Panel'
import { Button } from '@/components/ui/Button'
import { JourneyPanel } from '@/components/ux/JourneyPanel'
import { journeyForRole, resolvePrimaryRole } from '@/ux/journeys'

type Shortcut = {
  to: string
  label: string
  hint: string
  icon: typeof Users
  primary?: boolean
}

function greetingKey(hour: number) {
  if (hour < 12) return 'greetingMorning'
  if (hour < 17) return 'greetingAfternoon'
  return 'greetingEvening'
}

export function WorkspacePage() {
  const { t, i18n } = useTranslation()
  const { user, hasPermission, hasRole } = useAuth()
  const primaryRole = resolvePrimaryRole(user?.roles ?? [])
  const journey = useMemo(() => journeyForRole(primaryRole), [primaryRole])
  const hour = new Date().getHours()
  const firstName = (user?.displayName ?? '').split(/\s+/)[0] || t('there')
  const today = new Intl.DateTimeFormat(i18n.language?.startsWith('km') ? 'km-KH' : 'en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date())

  const nextStep = journey.steps.find((s) => s.status === 'available' && s.to && s.id !== 'login')
  const shortcuts = useMemo(() => {
    const items: Shortcut[] = []
    if (hasPermission('REPORT_EXECUTIVE') || hasPermission('REPORT_ACADEMIC') || hasPermission('REPORT_FINANCE') || hasPermission('SYSTEM_CONFIG')) {
      items.push({ to: '/app/dashboard', label: t('dashboard'), hint: t('quickLinkDashboardHint'), icon: LayoutDashboard, primary: true })
    }
    if (hasPermission('STUDENT_READ') || hasPermission('SYSTEM_CONFIG')) {
      items.push({ to: '/app/students', label: t('students'), hint: t('quickLinkStudentsHint'), icon: Users, primary: true })
    }
    if (hasRole('STUDENT')) {
      items.push({ to: '/app/my-profile', label: t('studentPortal'), hint: t('studentPortalHint'), icon: Users, primary: true })
    }
    if (hasRole('LECTURER')) {
      items.push({ to: '/app/lecturer-workspace', label: t('lecturerWorkspace'), hint: t('lecturerWorkspaceHint'), icon: BookOpen, primary: true })
    }
    if (hasPermission('ADMISSION_READ') || hasPermission('ADMISSION_WRITE') || hasPermission('SYSTEM_CONFIG')) {
      items.push({ to: '/app/admissions', label: t('admissions'), hint: t('quickLinkAdmissionsHint'), icon: ClipboardList, primary: true })
    }
    items.push({ to: '/app/settings', label: t('accountSettings'), hint: t('accountSettingsHint'), icon: Settings })
    if (hasPermission('COURSE_MANAGE') || hasPermission('REPORT_ACADEMIC') || hasPermission('SYSTEM_CONFIG') || hasRole('STUDENT') || hasRole('LECTURER')) {
      items.push({ to: '/app/courses', label: t('courses'), hint: t('quickLinkCoursesHint'), icon: BookOpen })
    }
    if (hasPermission('ENROLLMENT_MANAGE') || hasPermission('ENROLLMENT_SELF') || hasPermission('SYSTEM_CONFIG')) {
      items.push({ to: '/app/timetable', label: t('timetable'), hint: t('timetableLiveHint'), icon: CalendarDays })
    }
    if (hasPermission('FINANCE_MANAGE') || hasPermission('FINANCE_SELF') || hasPermission('REPORT_FINANCE') || hasPermission('SYSTEM_CONFIG')) {
      items.push({ to: '/app/finance', label: t('finance'), hint: t('quickLinkFinanceHint'), icon: Wallet })
    }
    if (hasPermission('LIBRARY_MANAGE') || hasPermission('LIBRARY_SELF') || hasPermission('SYSTEM_CONFIG')) {
      items.push({ to: '/app/library', label: t('library'), hint: t('libraryLiveHint'), icon: Library })
    }
    if (hasPermission('HELPDESK_MANAGE') || hasPermission('HELPDESK_SELF') || hasPermission('SYSTEM_CONFIG')) {
      items.push({ to: '/app/helpdesk', label: t('helpdesk'), hint: t('helpdeskLiveHint'), icon: Headphones })
    }
    if (hasPermission('HR_MANAGE') || hasPermission('REPORT_EXECUTIVE') || hasPermission('SYSTEM_CONFIG')) {
      items.push({ to: '/app/hr', label: t('hr'), hint: t('hrLiveHint'), icon: UserRoundCog })
    }
    if (hasPermission('STUDENT_READ') || hasPermission('LECTURER_READ') || hasPermission('REPORT_ACADEMIC') || hasPermission('PROGRAM_MANAGE') || hasPermission('SYSTEM_CONFIG')) {
      items.push({ to: '/app/programs', label: t('programs'), hint: t('programsHint'), icon: Compass })
    }
    return items
  }, [hasPermission, hasRole, t])

  const featured = shortcuts.filter((s) => s.primary).slice(0, 3)
  const more = shortcuts.filter((s) => !featured.includes(s))

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow={today}
        title={t(greetingKey(hour), { name: firstName })}
        description={t('workspaceHumanHint', { role: primaryRole.replaceAll('_', ' ').toLowerCase() })}
        actions={
          <div className="flex flex-wrap gap-2">
            {nextStep?.to && (
              <Link to={nextStep.to}>
                <Button>
                  {t('startHere')}
                  <ArrowRight size={16} />
                </Button>
              </Link>
            )}
            <Button variant="secondary" onClick={() => window.dispatchEvent(new Event('educore:open-search'))}>
              <Search size={16} />
              {t('search')}
            </Button>
          </div>
        }
      />

      {nextStep?.to && (
        <div className="welcome-strip px-5 py-5 md:px-6">
          <div className="flex flex-col gap-4 pl-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-sm font-medium text-[var(--text-muted)]">{t('recommendedNext')}</div>
              <div className="mt-1 font-display text-lg font-bold tracking-[-0.02em]">{t(nextStep.labelKey)}</div>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-[var(--text-muted)]">{t(nextStep.descriptionKey)}</p>
            </div>
            <Link to={nextStep.to}>
              <Button>
                {t(nextStep.actionKey ?? 'open')}
                <ArrowRight size={16} />
              </Button>
            </Link>
          </div>
        </div>
      )}

      <section>
        <div className="mb-3 flex items-end justify-between gap-3">
          <h2 className="section-title">{t('readyNow')}</h2>
          <p className="text-xs text-[var(--text-muted)]">{t('readyNowHuman')}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
          {featured.map((item) => {
            const Icon = item.icon
            return (
              <Link key={item.to} to={item.to} className="group">
                <article className="surface-card surface-card-hover h-full p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-muted)] text-[var(--text)]">
                      <Icon size={17} />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold tracking-[-0.015em]">{item.label}</div>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--text-muted)]">{item.hint}</p>
                      <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 group-hover:gap-1.5 dark:text-brand-300">
                        {t('open')}
                        <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                </article>
              </Link>
            )
          })}
        </div>
      </section>

      <JourneyPanel journey={journey} />

      {more.length > 0 && (
        <Panel title={t('moreShortcuts')} description={t('moreShortcutsHuman')}>
          <div className="divide-y divide-[var(--border)]">
            {more.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex items-center gap-3 py-3 first:pt-0 last:pb-0 transition-colors hover:bg-[var(--bg-muted)]/50 -mx-2 px-2 rounded-lg"
                >
                  <Icon size={16} className="shrink-0 text-[var(--text-muted)]" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">{item.label}</span>
                    <span className="block truncate text-xs text-[var(--text-muted)]">{item.hint}</span>
                  </span>
                  <ArrowRight size={14} className="shrink-0 text-[var(--text-muted)]" />
                </Link>
              )
            })}
          </div>
        </Panel>
      )}
    </div>
  )
}
