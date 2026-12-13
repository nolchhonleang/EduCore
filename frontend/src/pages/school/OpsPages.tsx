import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import type { LucideIcon } from 'lucide-react'
import {
  BookMarked,
  BookOpen,
  CircleDollarSign,
  ClipboardCheck,
  GraduationCap,
  Headphones,
  Library,
  UsersRound,
  Wallet,
} from 'lucide-react'
import { api, type ApiResponse } from '@/lib/api'
import { PageHeader } from '@/components/ui/PageHeader'
import { Panel } from '@/components/ui/Panel'
import { Badge } from '@/components/ui/Badge'
import { MetricCard } from '@/components/ui/MetricCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { MiniBars, ShareDonut } from '@/components/charts/CampusCharts'

function tone(status?: string) {
  const s = (status ?? '').toUpperCase()
  if (['ACTIVE', 'OPEN', 'AVAILABLE', 'ENROLLED', 'PRESENT', 'PAID', 'APPROVED', 'RESOLVED', 'RETURNED'].includes(s)) return 'success' as const
  if (['OVERDUE', 'ABSENT', 'UNPAID', 'HIGH', 'REJECTED'].includes(s)) return 'danger' as const
  if (['PARTIAL', 'LATE', 'IN_PROGRESS', 'SUBMITTED', 'UNDER_REVIEW'].includes(s)) return 'warning' as const
  return 'muted' as const
}

function DataTable({ headers, rows }: { headers: string[]; rows: React.ReactNode[][] }) {
  if (rows.length === 0) {
    return <EmptyState icon={BookOpen} title="No records" description="No live records for this view yet." />
  }
  return (
    <div className="table-scroll -mx-1 overflow-x-auto overscroll-x-contain px-1 sm:mx-0 sm:px-0">
      <table className="data-table min-w-[520px] md:min-w-full">
        <thead>
          <tr>{headers.map((h) => <th key={h}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((cells, idx) => (
            <tr key={idx}>{cells.map((cell, cIdx) => <td key={cIdx}>{cell}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ModuleShell({
  eyebrow,
  title,
  description,
  metrics,
  children,
  loading,
}: {
  eyebrow: string
  title: string
  description: string
  metrics?: { label: string; value?: number | string; icon: LucideIcon; tone?: 'brand' | 'teal' | 'indigo' | 'slate' }[]
  children: React.ReactNode
  loading?: boolean
}) {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow={eyebrow} title={title} description={description} />
      {metrics && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((m) => (
            <MetricCard key={m.label} label={m.label} value={m.value} icon={m.icon} tone={m.tone ?? 'brand'} loading={loading} />
          ))}
        </div>
      )}
      {children}
    </div>
  )
}

export function CoursesPage() {
  const { t } = useTranslation()
  const stats = useQuery({ queryKey: ['academic-stats'], queryFn: async () => (await api.get<ApiResponse<{ courses: number; activeOfferings: number; enrollments: number }>>('/api/v1/academic/stats')).data.data })
  const courses = useQuery({ queryKey: ['courses'], queryFn: async () => (await api.get<ApiResponse<Array<{ code: string; name: string; credits: number; departmentName?: string; status: string }>>>('/api/v1/courses')).data.data })
  const offerings = useQuery({ queryKey: ['offerings'], queryFn: async () => (await api.get<ApiResponse<Array<{ courseCode: string; courseName: string; sectionCode: string; lecturerName: string; room?: string; enrolledCount: number; capacity: number; status: string }>>>('/api/v1/course-offerings')).data.data })

  return (
    <ModuleShell
      eyebrow={t('navAcademic')}
      title={t('courses')}
      description={t('coursesLiveHint')}
      loading={stats.isLoading}
      metrics={[
        { label: t('courses'), value: stats.data?.courses, icon: BookOpen, tone: 'brand' },
        { label: t('activeOfferings'), value: stats.data?.activeOfferings, icon: GraduationCap, tone: 'teal' },
        { label: t('enrollments'), value: stats.data?.enrollments, icon: UsersRound, tone: 'indigo' },
      ]}
    >
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel className="lg:col-span-2" title={t('academicMix')} description={t('coursesLiveHint')}>
          {stats.isLoading ? <Skeleton className="h-40" /> : (
            <MiniBars
              data={[
                { name: t('courses'), value: stats.data?.courses ?? 0 },
                { name: t('activeOfferings'), value: stats.data?.activeOfferings ?? 0 },
                { name: t('enrollments'), value: stats.data?.enrollments ?? 0 },
              ]}
            />
          )}
        </Panel>
        <Panel title={t('enrollments')}>
          {stats.isLoading ? <Skeleton className="h-40" /> : (
            <ShareDonut
              centerLabel={t('navAcademic')}
              data={[
                { name: t('courses'), value: stats.data?.courses ?? 0 },
                { name: t('activeOfferings'), value: stats.data?.activeOfferings ?? 0 },
                { name: t('enrollments'), value: stats.data?.enrollments ?? 0 },
              ]}
            />
          )}
        </Panel>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title={t('courseCatalog')} bodyClassName="p-0">
          {courses.isLoading ? <div className="p-5"><Skeleton className="h-48" /></div> : (
            <DataTable
              headers={[t('code'), t('course'), t('credits'), t('department'), t('status')]}
              rows={(courses.data ?? []).map((c) => [
                <span className="font-semibold">{c.code}</span>,
                c.name,
                String(c.credits),
                c.departmentName ?? '—',
                <Badge tone={tone(c.status)}>{c.status}</Badge>,
              ])}
            />
          )}
        </Panel>
        <Panel title={t('currentOfferings')} bodyClassName="p-0">
          {offerings.isLoading ? <div className="p-5"><Skeleton className="h-48" /></div> : (
            <DataTable
              headers={[t('course'), t('section'), t('lecturers'), t('room'), t('enrollment'), t('status')]}
              rows={(offerings.data ?? []).map((o) => [
                <div><div className="font-semibold">{o.courseCode}</div><div className="text-xs text-[var(--text-muted)]">{o.courseName}</div></div>,
                o.sectionCode,
                o.lecturerName,
                o.room ?? '—',
                `${o.enrolledCount}/${o.capacity}`,
                <Badge tone={tone(o.status)}>{o.status}</Badge>,
              ])}
            />
          )}
        </Panel>
      </div>
    </ModuleShell>
  )
}

export function EnrollmentPage() {
  const { t } = useTranslation()
  const enrollments = useQuery({ queryKey: ['enrollments'], queryFn: async () => (await api.get<ApiResponse<Array<{ studentNumber: string; studentName: string; courseCode: string; courseName: string; sectionCode: string; status: string; enrolledAt: string }>>>('/api/v1/enrollments')).data.data })
  return (
    <ModuleShell eyebrow={t('navAcademic')} title={t('enrollment')} description={t('enrollmentLiveHint')}>
      <Panel title={t('enrollmentRoster')} bodyClassName="p-0">
        {enrollments.isLoading ? <div className="p-5"><Skeleton className="h-56" /></div> : (
          <DataTable
            headers={[t('studentNumber'), t('name'), t('course'), t('section'), t('status'), t('enrollment')]}
            rows={(enrollments.data ?? []).map((e) => [
              e.studentNumber,
              e.studentName,
              <div><div className="font-semibold">{e.courseCode}</div><div className="text-xs text-[var(--text-muted)]">{e.courseName}</div></div>,
              e.sectionCode,
              <Badge tone={tone(e.status)}>{e.status}</Badge>,
              new Date(e.enrolledAt).toLocaleDateString(),
            ])}
          />
        )}
      </Panel>
    </ModuleShell>
  )
}

export function TimetablePage() {
  const { t } = useTranslation()
  const days = ['', t('monday'), t('tuesday'), t('wednesday'), t('thursday'), t('friday'), t('saturday'), t('sunday')]
  const slots = useQuery({ queryKey: ['timetable'], queryFn: async () => (await api.get<ApiResponse<Array<{ courseCode: string; courseName: string; sectionCode: string; dayOfWeek: number; startTime: string; endTime: string; room?: string; lecturerName: string }>>>('/api/v1/timetable')).data.data })
  return (
    <ModuleShell eyebrow={t('navAcademic')} title={t('timetable')} description={t('timetableLiveHint')}>
      <Panel title={t('weeklySchedule')} bodyClassName="p-0">
        {slots.isLoading ? <div className="p-5"><Skeleton className="h-56" /></div> : (
          <DataTable
            headers={[t('day'), t('time'), t('course'), t('section'), t('room'), t('lecturers')]}
            rows={(slots.data ?? []).map((s) => [
              days[s.dayOfWeek] ?? String(s.dayOfWeek),
              `${s.startTime?.slice(0, 5)} – ${s.endTime?.slice(0, 5)}`,
              <div><div className="font-semibold">{s.courseCode}</div><div className="text-xs text-[var(--text-muted)]">{s.courseName}</div></div>,
              s.sectionCode,
              s.room ?? '—',
              s.lecturerName,
            ])}
          />
        )}
      </Panel>
    </ModuleShell>
  )
}

export function AttendancePage() {
  const { t } = useTranslation()
  const rows = useQuery({ queryKey: ['attendance'], queryFn: async () => (await api.get<ApiResponse<Array<{ courseCode: string; studentNumber: string; studentName: string; sessionDate: string; status: string }>>>('/api/v1/attendance')).data.data })
  return (
    <ModuleShell eyebrow={t('navAcademic')} title={t('attendance')} description={t('attendanceLiveHint')}>
      <Panel title={t('attendanceSessions')} bodyClassName="p-0">
        {rows.isLoading ? <div className="p-5"><Skeleton className="h-56" /></div> : (
          <DataTable
            headers={[t('date'), t('course'), t('studentNumber'), t('name'), t('status')]}
            rows={(rows.data ?? []).map((r) => [
              r.sessionDate,
              r.courseCode,
              r.studentNumber,
              r.studentName,
              <Badge tone={tone(r.status)}>{r.status}</Badge>,
            ])}
          />
        )}
      </Panel>
    </ModuleShell>
  )
}

export function GradesPage() {
  const { t } = useTranslation()
  const rows = useQuery({ queryKey: ['grades'], queryFn: async () => (await api.get<ApiResponse<Array<{ courseCode: string; studentNumber: string; studentName: string; assessmentType: string; score?: number; maxScore: number; letterGrade?: string; status: string }>>>('/api/v1/grades')).data.data })
  return (
    <ModuleShell eyebrow={t('navAcademic')} title={t('grades')} description={t('gradesLiveHint')}>
      <Panel title={t('gradeBook')} bodyClassName="p-0">
        {rows.isLoading ? <div className="p-5"><Skeleton className="h-56" /></div> : (
          <DataTable
            headers={[t('course'), t('studentNumber'), t('name'), t('assessment'), t('score'), t('letter'), t('status')]}
            rows={(rows.data ?? []).map((r) => [
              r.courseCode,
              r.studentNumber,
              r.studentName,
              r.assessmentType,
              `${r.score ?? '—'}/${r.maxScore}`,
              r.letterGrade ?? '—',
              <Badge tone={tone(r.status)}>{r.status}</Badge>,
            ])}
          />
        )}
      </Panel>
    </ModuleShell>
  )
}

export function FinancePage() {
  const { t } = useTranslation()
  const stats = useQuery({ queryKey: ['finance-stats'], queryFn: async () => (await api.get<ApiResponse<{ openAccounts: number; unpaidInvoices: number; outstandingBalance: number; paymentsThisTerm: number }>>('/api/v1/finance/stats')).data.data })
  const accounts = useQuery({ queryKey: ['finance-accounts'], queryFn: async () => (await api.get<ApiResponse<Array<{ studentNumber: string; studentName: string; currency: string; balance: number; status: string }>>>('/api/v1/finance/accounts')).data.data })
  const invoices = useQuery({ queryKey: ['finance-invoices'], queryFn: async () => (await api.get<ApiResponse<Array<{ invoiceNumber: string; studentName: string; description: string; amount: number; dueDate?: string; status: string }>>>('/api/v1/finance/invoices')).data.data })
  const payments = useQuery({ queryKey: ['finance-payments'], queryFn: async () => (await api.get<ApiResponse<Array<{ paymentNumber: string; studentNumber: string; amount: number; method: string; paidAt: string }>>>('/api/v1/finance/payments')).data.data })

  return (
    <ModuleShell
      eyebrow={t('navServices')}
      title={t('finance')}
      description={t('financeLiveHint')}
      loading={stats.isLoading}
      metrics={[
        { label: t('openAccounts'), value: stats.data?.openAccounts, icon: Wallet, tone: 'brand' },
        { label: t('unpaidInvoices'), value: stats.data?.unpaidInvoices, icon: CircleDollarSign, tone: 'slate' },
        { label: t('outstandingBalance'), value: stats.data ? `$${Number(stats.data.outstandingBalance).toFixed(2)}` : undefined, icon: CircleDollarSign, tone: 'indigo' },
        { label: t('payments'), value: stats.data?.paymentsThisTerm, icon: ClipboardCheck, tone: 'teal' },
      ]}
    >
      <Panel title={t('serviceLoad')} description={t('financeLiveHint')}>
        {stats.isLoading ? <Skeleton className="h-40" /> : (
          <MiniBars
            data={[
              { name: t('openAccounts'), value: stats.data?.openAccounts ?? 0 },
              { name: t('unpaidInvoices'), value: stats.data?.unpaidInvoices ?? 0 },
              { name: t('payments'), value: stats.data?.paymentsThisTerm ?? 0 },
            ]}
          />
        )}
      </Panel>
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title={t('feeAccounts')} bodyClassName="p-0">
          {accounts.isLoading ? <div className="p-5"><Skeleton className="h-40" /></div> : (
            <DataTable
              headers={[t('studentNumber'), t('name'), t('balance'), t('status')]}
              rows={(accounts.data ?? []).map((a) => [
                a.studentNumber,
                a.studentName,
                `${a.currency} ${Number(a.balance).toFixed(2)}`,
                <Badge tone={tone(a.status)}>{a.status}</Badge>,
              ])}
            />
          )}
        </Panel>
        <Panel title={t('invoices')} bodyClassName="p-0">
          {invoices.isLoading ? <div className="p-5"><Skeleton className="h-40" /></div> : (
            <DataTable
              headers={[t('invoice'), t('name'), t('amount'), t('dueDate'), t('status')]}
              rows={(invoices.data ?? []).map((inv) => [
                <div><div className="font-semibold">{inv.invoiceNumber}</div><div className="text-xs text-[var(--text-muted)]">{inv.description}</div></div>,
                inv.studentName,
                `$${Number(inv.amount).toFixed(2)}`,
                inv.dueDate ?? '—',
                <Badge tone={tone(inv.status)}>{inv.status}</Badge>,
              ])}
            />
          )}
        </Panel>
      </div>
      <Panel title={t('payments')} bodyClassName="p-0">
        {payments.isLoading ? <div className="p-5"><Skeleton className="h-40" /></div> : (
          <DataTable
            headers={[t('payment'), t('studentNumber'), t('amount'), t('method'), t('date')]}
            rows={(payments.data ?? []).map((p) => [
              p.paymentNumber,
              p.studentNumber,
              `$${Number(p.amount).toFixed(2)}`,
              p.method,
              new Date(p.paidAt).toLocaleString(),
            ])}
          />
        )}
      </Panel>
    </ModuleShell>
  )
}

export function LibraryPage() {
  const { t } = useTranslation()
  const stats = useQuery({ queryKey: ['library-stats'], queryFn: async () => (await api.get<ApiResponse<{ catalogItems: number; availableCopies: number; activeLoans: number; overdueLoans: number }>>('/api/v1/library/stats')).data.data })
  const items = useQuery({ queryKey: ['library-items'], queryFn: async () => (await api.get<ApiResponse<Array<{ isbn?: string; title: string; author?: string; category: string; copiesTotal: number; copiesAvailable: number; status: string }>>>('/api/v1/library/items')).data.data })
  const loans = useQuery({ queryKey: ['library-loans'], queryFn: async () => (await api.get<ApiResponse<Array<{ title: string; borrowerName: string; loanedAt: string; dueAt: string; status: string }>>>('/api/v1/library/loans')).data.data })

  return (
    <ModuleShell
      eyebrow={t('navServices')}
      title={t('library')}
      description={t('libraryLiveHint')}
      loading={stats.isLoading}
      metrics={[
        { label: t('catalogItems'), value: stats.data?.catalogItems, icon: Library, tone: 'brand' },
        { label: t('availableCopies'), value: stats.data?.availableCopies, icon: BookMarked, tone: 'teal' },
        { label: t('activeLoans'), value: stats.data?.activeLoans, icon: BookOpen, tone: 'indigo' },
        { label: t('overdueLoans'), value: stats.data?.overdueLoans, icon: ClipboardCheck, tone: 'slate' },
      ]}
    >
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel className="lg:col-span-2" title={t('serviceLoad')} description={t('libraryLiveHint')}>
          {stats.isLoading ? <Skeleton className="h-40" /> : (
            <MiniBars
              data={[
                { name: t('catalogItems'), value: stats.data?.catalogItems ?? 0 },
                { name: t('availableCopies'), value: stats.data?.availableCopies ?? 0 },
                { name: t('activeLoans'), value: stats.data?.activeLoans ?? 0 },
                { name: t('overdueLoans'), value: stats.data?.overdueLoans ?? 0 },
              ]}
            />
          )}
        </Panel>
        <Panel title={t('loans')}>
          {stats.isLoading ? <Skeleton className="h-40" /> : (
            <ShareDonut
              centerLabel={t('library')}
              data={[
                { name: t('activeLoans'), value: stats.data?.activeLoans ?? 0 },
                { name: t('overdueLoans'), value: stats.data?.overdueLoans ?? 0 },
                { name: t('availableCopies'), value: stats.data?.availableCopies ?? 0 },
              ]}
            />
          )}
        </Panel>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title={t('catalog')} bodyClassName="p-0">
          {items.isLoading ? <div className="p-5"><Skeleton className="h-48" /></div> : (
            <DataTable
              headers={[t('title'), t('author'), t('category'), t('copies'), t('status')]}
              rows={(items.data ?? []).map((it) => [
                <div><div className="font-semibold">{it.title}</div><div className="text-xs text-[var(--text-muted)]">{it.isbn ?? '—'}</div></div>,
                it.author ?? '—',
                it.category,
                `${it.copiesAvailable}/${it.copiesTotal}`,
                <Badge tone={tone(it.status)}>{it.status}</Badge>,
              ])}
            />
          )}
        </Panel>
        <Panel title={t('loans')} bodyClassName="p-0">
          {loans.isLoading ? <div className="p-5"><Skeleton className="h-48" /></div> : (
            <DataTable
              headers={[t('title'), t('borrower'), t('dueDate'), t('status')]}
              rows={(loans.data ?? []).map((l) => [
                l.title,
                l.borrowerName,
                new Date(l.dueAt).toLocaleDateString(),
                <Badge tone={tone(l.status)}>{l.status}</Badge>,
              ])}
            />
          )}
        </Panel>
      </div>
    </ModuleShell>
  )
}

export function HelpdeskPage() {
  const { t } = useTranslation()
  const stats = useQuery({ queryKey: ['helpdesk-stats'], queryFn: async () => (await api.get<ApiResponse<{ openTickets: number; inProgress: number; resolved: number; highPriority: number }>>('/api/v1/helpdesk/stats')).data.data })
  const tickets = useQuery({ queryKey: ['helpdesk-tickets'], queryFn: async () => (await api.get<ApiResponse<Array<{ ticketNumber: string; subject: string; category: string; priority: string; status: string; requesterName: string; assigneeName: string; createdAt: string }>>>('/api/v1/helpdesk/tickets')).data.data })

  return (
    <ModuleShell
      eyebrow={t('navServices')}
      title={t('helpdesk')}
      description={t('helpdeskLiveHint')}
      loading={stats.isLoading}
      metrics={[
        { label: t('openTickets'), value: stats.data?.openTickets, icon: Headphones, tone: 'brand' },
        { label: t('inProgress'), value: stats.data?.inProgress, icon: ClipboardCheck, tone: 'indigo' },
        { label: t('resolved'), value: stats.data?.resolved, icon: ClipboardCheck, tone: 'teal' },
        { label: t('highPriority'), value: stats.data?.highPriority, icon: Headphones, tone: 'slate' },
      ]}
    >
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel className="lg:col-span-2" title={t('serviceLoad')} description={t('helpdeskLiveHint')}>
          {stats.isLoading ? <Skeleton className="h-40" /> : (
            <MiniBars
              data={[
                { name: t('openTickets'), value: stats.data?.openTickets ?? 0 },
                { name: t('inProgress'), value: stats.data?.inProgress ?? 0 },
                { name: t('resolved'), value: stats.data?.resolved ?? 0 },
                { name: t('highPriority'), value: stats.data?.highPriority ?? 0 },
              ]}
            />
          )}
        </Panel>
        <Panel title={t('ticketQueue')}>
          {stats.isLoading ? <Skeleton className="h-40" /> : (
            <ShareDonut
              centerLabel={t('helpdesk')}
              data={[
                { name: t('openTickets'), value: stats.data?.openTickets ?? 0 },
                { name: t('inProgress'), value: stats.data?.inProgress ?? 0 },
                { name: t('resolved'), value: stats.data?.resolved ?? 0 },
              ]}
            />
          )}
        </Panel>
      </div>
      <Panel title={t('ticketQueue')} bodyClassName="p-0">
        {tickets.isLoading ? <div className="p-5"><Skeleton className="h-56" /></div> : (
          <DataTable
            headers={[t('ticket'), t('subject'), t('category'), t('priority'), t('requester'), t('assignee'), t('status')]}
            rows={(tickets.data ?? []).map((tk) => [
              tk.ticketNumber,
              tk.subject,
              tk.category,
              <Badge tone={tone(tk.priority)}>{tk.priority}</Badge>,
              tk.requesterName,
              tk.assigneeName,
              <Badge tone={tone(tk.status)}>{tk.status}</Badge>,
            ])}
          />
        )}
      </Panel>
    </ModuleShell>
  )
}

export function HrPage() {
  const { t } = useTranslation()
  const employees = useQuery({ queryKey: ['hr-employees'], queryFn: async () => (await api.get<ApiResponse<Array<{ employeeNumber: string; fullName: string; email: string; positionTitle?: string; departmentName?: string; employmentType: string; status: string; hireDate?: string }>>>('/api/v1/hr/employees')).data.data })
  return (
    <ModuleShell eyebrow={t('navServices')} title={t('hr')} description={t('hrLiveHint')}>
      <Panel title={t('employeeDirectory')} bodyClassName="p-0">
        {employees.isLoading ? <div className="p-5"><Skeleton className="h-56" /></div> : (
          <DataTable
            headers={[t('employeeNumber'), t('name'), t('email'), t('position'), t('department'), t('type'), t('status')]}
            rows={(employees.data ?? []).map((e) => [
              e.employeeNumber,
              e.fullName,
              e.email,
              e.positionTitle ?? '—',
              e.departmentName ?? '—',
              e.employmentType,
              <Badge tone={tone(e.status)}>{e.status}</Badge>,
            ])}
          />
        )}
      </Panel>
    </ModuleShell>
  )
}
