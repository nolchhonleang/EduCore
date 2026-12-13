import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import {
  BookOpen,
  Building2,
  CalendarDays,
  ClipboardCheck,
  FileText,
  GraduationCap,
  Headphones,
  Library,
  Wallet,
} from 'lucide-react'
import { api, type ApiResponse } from '@/lib/api'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { PageHeader } from '@/components/ui/PageHeader'
import { Panel } from '@/components/ui/Panel'
import { Skeleton } from '@/components/ui/Skeleton'
import { JourneyPanel } from '@/components/ux/JourneyPanel'
import { journeyForRole } from '@/ux/journeys'

type StudentDetail = {
  id: string
  studentNumber: string
  firstName: string
  lastName: string
  email: string
  status: string
  programName?: string
  departmentName?: string
  facultyName?: string
  campusName?: string
  enrollmentDate?: string
  expectedGraduation?: string
}

export function MyStudentProfilePage() {
  const { t } = useTranslation()
  const journey = useMemo(() => journeyForRole('STUDENT'), [])
  const { data, isLoading, isError } = useQuery({
    queryKey: ['my-student-profile'],
    queryFn: async () => (await api.get<ApiResponse<StudentDetail>>('/api/v1/students/me')).data.data,
  })

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-36" />
        <div className="grid gap-4 md:grid-cols-3"><Skeleton className="h-28" /><Skeleton className="h-28" /><Skeleton className="h-28" /></div>
      </div>
    )
  }

  if (isError || !data) {
    return <p className="text-[var(--danger-text)]">{t('profileLoadError')}</p>
  }

  return (
    <div className="space-y-6">
      <div className="hero-card p-6 md:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-blue-100">{t('studentPortal')}</div>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
              {t('welcomeUser', { name: data.firstName })}
            </h1>
            <p className="mt-2 max-w-xl text-sm text-blue-100">
              {data.programName ?? t('program')} · {data.studentNumber}
            </p>
          </div>
          <Badge tone="success">{data.status}</Badge>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <HeroStat label={t('faculty')} value={data.facultyName ?? '—'} />
          <HeroStat label={t('campus')} value={data.campusName ?? '—'} />
          <HeroStat label={t('enrollment')} value={data.enrollmentDate ?? '—'} />
        </div>
      </div>

      <PageHeader title={t('academicSnapshot')} description={t('studentPortalHint')} />

      <section className="grid gap-4 md:grid-cols-3">
        <StatCard icon={GraduationCap} label={t('studentNumber')} value={data.studentNumber} />
        <StatCard icon={BookOpen} label={t('program')} value={data.programName ?? '—'} />
        <StatCard icon={Building2} label={t('department')} value={data.departmentName ?? '—'} />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Panel title={t('academic')} description={`${data.email}`}>
          <dl className="grid gap-3 sm:grid-cols-2">
            <Item label={t('expectedGraduation')} value={data.expectedGraduation} />
            <Item label={t('status')} value={data.status} />
          </dl>
        </Panel>
        <Panel title={t('quickActions')} description={t('studentQuickActionsHint')}>
          <div className="grid gap-2 sm:grid-cols-2">
            <Link to="/app/timetable"><Button variant="secondary" className="w-full justify-start"><CalendarDays size={16} />{t('timetable')}</Button></Link>
            <Link to="/app/enrollment"><Button variant="secondary" className="w-full justify-start"><BookOpen size={16} />{t('enrollment')}</Button></Link>
            <Link to="/app/attendance"><Button variant="secondary" className="w-full justify-start"><ClipboardCheck size={16} />{t('attendance')}</Button></Link>
            <Link to="/app/grades"><Button variant="secondary" className="w-full justify-start"><GraduationCap size={16} />{t('grades')}</Button></Link>
            <Link to="/app/finance"><Button variant="secondary" className="w-full justify-start"><Wallet size={16} />{t('finance')}</Button></Link>
            <Link to="/app/library"><Button variant="secondary" className="w-full justify-start"><Library size={16} />{t('library')}</Button></Link>
            <Link to="/app/documents"><Button variant="secondary" className="w-full justify-start"><FileText size={16} />{t('documents')}</Button></Link>
            <Link to="/app/helpdesk"><Button variant="ghost" className="w-full justify-start"><Headphones size={16} />{t('helpdesk')}</Button></Link>
          </div>
        </Panel>
      </section>

      <JourneyPanel journey={journey} />
    </div>
  )
}

function HeroStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/12 px-4 py-3 backdrop-blur-sm">
      <div className="text-[11px] uppercase tracking-wide text-blue-100">{label}</div>
      <div className="mt-1 truncate text-sm font-semibold text-white">{value}</div>
    </div>
  )
}

function StatCard({ icon: Icon, label, value }: { icon: typeof GraduationCap; label: string; value: string }) {
  return (
    <div className="surface-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm text-[var(--text-muted)]">{label}</div>
          <div className="mt-2 text-lg font-bold tracking-tight">{value}</div>
        </div>
        <div className="rounded-2xl bg-brand-50 p-2.5 text-brand-700 dark:bg-brand-950 dark:text-brand-200"><Icon size={18} /></div>
      </div>
    </div>
  )
}

function Item({ label, value }: { label: string; value?: string }) {
  return (
    <div className="rounded-2xl bg-[var(--bg)] p-4">
      <dt className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">{label}</dt>
      <dd className="mt-1 text-sm font-semibold">{value || '—'}</dd>
    </div>
  )
}
