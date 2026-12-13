import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import {
  Building2,
  GraduationCap,
  Users,
  BookOpenCheck,
  FileText,
  Library,
  Wallet,
  ClipboardList,
  ArrowUpRight,
  BookOpen,
  Headphones,
  UserRoundCog,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { api, type ApiResponse, type PageResponse } from '@/lib/api'
import { useAuth } from '@/auth/AuthContext'
import { MetricCard } from '@/components/ui/MetricCard'
import { Panel } from '@/components/ui/Panel'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { Badge } from '@/components/ui/Badge'
import { CompositionBars, MiniBars, OperationsArea, ShareDonut } from '@/components/charts/CampusCharts'

type ExecutiveDashboard = {
  universityName: string
  totalStudents: number
  activeStudents: number
  totalLecturers: number
  academicPrograms: number
  faculties: number
  departments: number
  campuses: number
  newApplicants: number
  outstandingFeeAccounts: number
  activeCourses: number
  libraryLoans: number
}

type Finding = {
  id: string
  severity: string
  title: string
  checkCode: string
  status: string
}

type AcademicStats = { courses: number; activeOfferings: number; enrollments: number }
type FinanceStats = { openAccounts: number; unpaidInvoices: number; outstandingBalance: number; paymentsThisTerm: number }
type LibraryStats = { catalogItems: number; availableCopies: number; activeLoans: number; overdueLoans: number }
type HelpdeskStats = { openTickets: number; inProgress: number; resolved: number; highPriority: number }

export function DashboardPage() {
  const { t, i18n } = useTranslation()
  const { user, hasPermission } = useAuth()
  const { data, isLoading, isError } = useQuery({
    queryKey: ['executive-dashboard'],
    queryFn: async () => (await api.get<ApiResponse<ExecutiveDashboard>>('/api/v1/dashboard/executive')).data.data,
  })

  const canReadQuality = hasPermission('DATA_QUALITY_READ') || hasPermission('DATA_QUALITY_MANAGE') || hasPermission('AUDIT_READ') || hasPermission('SYSTEM_CONFIG')
  const canOps = hasPermission('SYSTEM_CONFIG') || hasPermission('REPORT_ACADEMIC') || hasPermission('REPORT_EXECUTIVE') || hasPermission('REPORT_FINANCE')

  const findings = useQuery({
    queryKey: ['dq-findings-dash'],
    enabled: canReadQuality,
    queryFn: async () => (await api.get<ApiResponse<PageResponse<Finding>>>('/api/v1/governance/data-quality/findings', { params: { status: 'OPEN', size: 5 } })).data.data,
  })

  const academic = useQuery({
    queryKey: ['academic-stats-dash'],
    enabled: canOps,
    queryFn: async () => (await api.get<ApiResponse<AcademicStats>>('/api/v1/academic/stats')).data.data,
  })
  const finance = useQuery({
    queryKey: ['finance-stats-dash'],
    enabled: hasPermission('FINANCE_MANAGE') || hasPermission('REPORT_FINANCE') || hasPermission('SYSTEM_CONFIG'),
    queryFn: async () => (await api.get<ApiResponse<FinanceStats>>('/api/v1/finance/stats')).data.data,
  })
  const library = useQuery({
    queryKey: ['library-stats-dash'],
    enabled: hasPermission('LIBRARY_MANAGE') || hasPermission('SYSTEM_CONFIG'),
    queryFn: async () => (await api.get<ApiResponse<LibraryStats>>('/api/v1/library/stats')).data.data,
  })
  const helpdesk = useQuery({
    queryKey: ['helpdesk-stats-dash'],
    enabled: hasPermission('HELPDESK_MANAGE') || hasPermission('SYSTEM_CONFIG'),
    queryFn: async () => (await api.get<ApiResponse<HelpdeskStats>>('/api/v1/helpdesk/stats')).data.data,
  })

  const metrics = [
    { label: t('totalStudents'), value: data?.totalStudents, icon: Users, tone: 'brand' as const, className: 'stagger-1' },
    { label: t('lecturersMetric'), value: data?.totalLecturers, icon: GraduationCap, tone: 'indigo' as const, className: 'stagger-2' },
    { label: t('academicPrograms'), value: data?.academicPrograms, icon: Building2, tone: 'slate' as const, className: 'stagger-3' },
    { label: t('activeStudents'), value: data?.activeStudents, icon: BookOpenCheck, tone: 'teal' as const, className: 'stagger-4' },
  ]

  const composition = useMemo(
    () => [
      { name: t('students'), value: data?.totalStudents ?? 0 },
      { name: t('lecturers'), value: data?.totalLecturers ?? 0 },
      { name: t('programs'), value: data?.academicPrograms ?? 0 },
      { name: t('faculties'), value: data?.faculties ?? 0 },
      { name: t('departments'), value: data?.departments ?? 0 },
      { name: t('campuses'), value: data?.campuses ?? 0 },
    ],
    [data, t],
  )

  const opsPulse = useMemo(
    () => [
      { name: t('newApplicants'), value: data?.newApplicants ?? 0 },
      { name: t('activeCourses'), value: data?.activeCourses ?? 0 },
      { name: t('outstandingFees'), value: data?.outstandingFeeAccounts ?? 0 },
      { name: t('libraryLoans'), value: data?.libraryLoans ?? 0 },
      { name: t('enrollments'), value: academic.data?.enrollments ?? 0 },
      { name: t('openTickets'), value: helpdesk.data?.openTickets ?? 0 },
    ],
    [data, academic.data, helpdesk.data, t],
  )

  const academicShare = useMemo(
    () => [
      { name: t('courses'), value: academic.data?.courses ?? data?.activeCourses ?? 0 },
      { name: t('activeOfferings'), value: academic.data?.activeOfferings ?? 0 },
      { name: t('enrollments'), value: academic.data?.enrollments ?? 0 },
    ],
    [academic.data, data, t],
  )

  const serviceBars = useMemo(
    () => [
      { name: t('openAccounts'), value: finance.data?.openAccounts ?? data?.outstandingFeeAccounts ?? 0 },
      { name: t('unpaidInvoices'), value: finance.data?.unpaidInvoices ?? 0 },
      { name: t('activeLoans'), value: library.data?.activeLoans ?? data?.libraryLoans ?? 0 },
      { name: t('openTickets'), value: helpdesk.data?.openTickets ?? 0 },
      { name: t('resolved'), value: helpdesk.data?.resolved ?? 0 },
    ],
    [finance.data, library.data, helpdesk.data, data, t],
  )

  const shortcuts = [
    { to: '/app/students', label: t('students'), icon: Users, show: hasPermission('STUDENT_READ') || hasPermission('SYSTEM_CONFIG') },
    { to: '/app/courses', label: t('courses'), icon: BookOpen, show: hasPermission('COURSE_MANAGE') || hasPermission('REPORT_ACADEMIC') || hasPermission('SYSTEM_CONFIG') },
    { to: '/app/documents', label: t('documents'), icon: FileText, show: hasPermission('DOCUMENT_MANAGE') || hasPermission('SYSTEM_CONFIG') },
    { to: '/app/finance', label: t('finance'), icon: Wallet, show: hasPermission('FINANCE_MANAGE') || hasPermission('REPORT_FINANCE') || hasPermission('SYSTEM_CONFIG') },
    { to: '/app/library', label: t('library'), icon: Library, show: hasPermission('LIBRARY_MANAGE') || hasPermission('SYSTEM_CONFIG') },
    { to: '/app/admissions', label: t('admissions'), icon: ClipboardList, show: hasPermission('ADMISSION_READ') || hasPermission('ADMISSION_WRITE') || hasPermission('SYSTEM_CONFIG') },
    { to: '/app/helpdesk', label: t('helpdesk'), icon: Headphones, show: hasPermission('HELPDESK_MANAGE') || hasPermission('SYSTEM_CONFIG') },
    { to: '/app/hr', label: t('hr'), icon: UserRoundCog, show: hasPermission('HR_MANAGE') || hasPermission('REPORT_EXECUTIVE') || hasPermission('SYSTEM_CONFIG') },
  ].filter((item) => item.show)

  const today = new Intl.DateTimeFormat(i18n.language === 'km' ? 'km-KH' : 'en-GB', {
    weekday: 'long',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date())

  return (
    <div className="space-y-6">
      <div className="welcome-strip fade-rise px-5 py-5 md:px-7 md:py-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 pl-2">
            <div className="eyebrow">{data?.universityName ?? 'EduCore University'}</div>
            <h1 className="page-title mt-1.5">
              {t('welcomeUser', { name: user?.displayName?.split(' ')[0] ?? 'Admin' })}
            </h1>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[var(--text-muted)]">{t('liveFromData')}</p>
          </div>
          <div className="rounded-xl border border-[var(--glass-border)] bg-[var(--glass)] px-3.5 py-2 text-xs font-semibold text-[var(--text-muted)] shadow-[var(--shadow-sm)] backdrop-blur-md">
            {today}
          </div>
        </div>
      </div>

      {isError && (
        <div className="rounded-2xl border border-red-200 bg-[var(--danger-bg)] px-4 py-3 text-sm text-[var(--danger-text)]" role="alert">
          {t('dashboardLoadError')}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <MetricCard
            key={metric.label}
            label={metric.label}
            value={metric.value}
            icon={metric.icon}
            tone={metric.tone}
            loading={isLoading}
            className={metric.className}
          />
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <Panel
          className="fade-rise stagger-2 xl:col-span-2"
          title={t('institutionalComposition')}
          description={t('institutionalCompositionHint')}
        >
          {isLoading ? <Skeleton className="h-64" /> : <CompositionBars data={composition} />}
        </Panel>

        <Panel className="fade-rise stagger-3" title={t('academicMix')} description={t('academicMixHint')}>
          {academic.isLoading && !data ? <Skeleton className="h-56" /> : <ShareDonut data={academicShare} centerLabel={t('navAcademic')} />}
        </Panel>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <Panel className="fade-rise stagger-4 xl:col-span-2" title={t('operationsPulse')} description={t('operationsPulseHint')}>
          {isLoading ? <Skeleton className="h-56" /> : <OperationsArea data={opsPulse} />}
          <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <ReadyStat label={t('newApplicants')} value={data?.newApplicants} note={t('liveData')} />
            <ReadyStat label={t('activeCourses')} value={data?.activeCourses} note={t('liveData')} />
            <ReadyStat label={t('outstandingFees')} value={data?.outstandingFeeAccounts} note={t('liveData')} />
            <ReadyStat label={t('libraryLoans')} value={data?.libraryLoans} note={t('liveData')} />
          </div>
        </Panel>

        <Panel className="fade-rise stagger-4" title={t('pendingTasks')} description={t('pendingTasksHint')}>
          {!canReadQuality && (
            <p className="text-sm text-[var(--text-muted)]">{t('pendingTasksNoAccess')}</p>
          )}
          {canReadQuality && findings.isLoading && <Skeleton className="h-40" />}
          {canReadQuality && !findings.isLoading && (findings.data?.content.length ?? 0) === 0 && (
            <p className="text-sm text-[var(--text-muted)]">{t('noOpenFindings')}</p>
          )}
          <ul className="space-y-3">
            {findings.data?.content.map((item) => (
              <li key={item.id} className="rounded-2xl border border-[var(--glass-border)] bg-[var(--glass)] p-3.5 backdrop-blur-sm transition hover:border-[var(--border-strong)]">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={item.severity === 'CRITICAL' || item.severity === 'HIGH' ? 'danger' : 'warning'}>{item.severity}</Badge>
                  <span className="font-mono text-[10px] text-[var(--text-muted)]">{item.checkCode}</span>
                </div>
                <div className="mt-2 text-sm font-semibold tracking-[-0.01em]">{item.title}</div>
              </li>
            ))}
          </ul>
          {canReadQuality && (
            <Link to="/app/data-quality" className="mt-4 inline-flex">
              <Button variant="secondary" size="sm">
                {t('openDataQuality')}
                <ArrowUpRight size={14} />
              </Button>
            </Link>
          )}
        </Panel>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Panel className="fade-rise stagger-5 lg:col-span-2" title={t('serviceLoad')} description={t('serviceLoadHint')}>
          <MiniBars data={serviceBars} />
        </Panel>
        <Panel className="fade-rise stagger-5" title={t('quickActions')}>
          <div className="grid gap-2">
            {shortcuts.map((item) => {
              const Icon = item.icon
              return (
                <Link key={item.to} to={item.to}>
                  <Button variant="secondary" className="w-full justify-start">
                    <Icon size={16} />
                    {item.label}
                  </Button>
                </Link>
              )
            })}
          </div>
        </Panel>
      </section>
    </div>
  )
}

function ReadyStat({ label, value, note }: { label: string; value?: number; note: string }) {
  return (
    <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--glass)] p-3.5 backdrop-blur-sm">
      <div className="text-xs font-medium text-[var(--text-muted)]">{label}</div>
      <div className="font-display mt-1.5 text-xl font-bold tabular-nums tracking-[-0.03em]">{(value ?? 0).toLocaleString()}</div>
      <div className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.06em] text-teal-800 dark:text-teal-200">{note}</div>
    </div>
  )
}
