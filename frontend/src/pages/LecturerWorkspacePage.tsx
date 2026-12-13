import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { BookOpen, CalendarDays, ClipboardCheck, GraduationCap, Users } from 'lucide-react'
import { api, type ApiResponse, type PageResponse } from '@/lib/api'
import { useAuth } from '@/auth/AuthContext'
import { PageHeader } from '@/components/ui/PageHeader'
import { Panel } from '@/components/ui/Panel'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'
import { JourneyPanel } from '@/components/ux/JourneyPanel'
import { journeyForRole } from '@/ux/journeys'

type StudentSummary = {
  id: string
  studentNumber: string
  firstName: string
  lastName: string
  programName?: string
  status: string
}

type Program = { id: string; code: string; name: string; departmentName: string }
type TimetableSlot = {
  courseCode: string
  courseName: string
  sectionCode: string
  dayOfWeek: number
  startTime: string
  endTime: string
  room?: string
  lecturerName: string
}

export function LecturerWorkspacePage() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const journey = useMemo(() => journeyForRole('LECTURER'), [])
  const days = ['', t('monday'), t('tuesday'), t('wednesday'), t('thursday'), t('friday'), t('saturday'), t('sunday')]

  const students = useQuery({
    queryKey: ['lecturer-students'],
    queryFn: async () => (await api.get<ApiResponse<PageResponse<StudentSummary>>>('/api/v1/students', { params: { size: 5 } })).data.data,
  })

  const programs = useQuery({
    queryKey: ['lecturer-programs'],
    queryFn: async () => (await api.get<ApiResponse<Program[]>>('/api/v1/programs')).data.data,
  })

  const timetable = useQuery({
    queryKey: ['lecturer-timetable'],
    queryFn: async () => (await api.get<ApiResponse<TimetableSlot[]>>('/api/v1/timetable')).data.data,
  })

  return (
    <div className="space-y-6">
      <div className="hero-card p-6 md:p-7">
        <div className="text-sm font-medium text-blue-100">{t('lecturerWorkspace')}</div>
        <h1 className="mt-1 text-3xl font-bold text-white">{t('welcomeUser', { name: user?.displayName?.split(' ')[0] ?? 'Lecturer' })}</h1>
        <p className="mt-2 max-w-2xl text-sm text-blue-100">{t('lecturerWorkspaceHint')}</p>
      </div>

      <PageHeader title={t('teachingOverview')} description={t('lecturerOverviewHint')} />

      <section className="grid gap-4 lg:grid-cols-3">
        <Panel className="lg:col-span-2" title={t('todaySchedule')} description={t('todayScheduleHint')} bodyClassName="p-0">
          {timetable.isLoading ? (
            <div className="p-5"><Skeleton className="h-40" /></div>
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {(timetable.data ?? []).slice(0, 6).map((slot, idx) => (
                <li key={`${slot.courseCode}-${slot.sectionCode}-${idx}`} className="flex items-start justify-between gap-3 px-5 py-3">
                  <div>
                    <div className="font-semibold">{slot.courseCode} · {slot.courseName}</div>
                    <div className="text-xs text-[var(--text-muted)]">
                      {days[slot.dayOfWeek] ?? slot.dayOfWeek} · {slot.startTime?.slice(0, 5)} – {slot.endTime?.slice(0, 5)} · {slot.room ?? '—'}
                    </div>
                  </div>
                  <Badge tone="muted">{slot.sectionCode}</Badge>
                </li>
              ))}
              {(timetable.data ?? []).length === 0 && (
                <li className="px-5 py-6 text-sm text-[var(--text-muted)]">{t('noResults')}</li>
              )}
            </ul>
          )}
          <div className="flex flex-wrap gap-2 border-t border-[var(--border)] p-4">
            <Link to="/app/attendance"><Button variant="secondary"><ClipboardCheck size={16} />{t('journeyStepRecordAttendance')}</Button></Link>
            <Link to="/app/grades"><Button variant="ghost"><GraduationCap size={16} />{t('journeyStepSubmitGrades')}</Button></Link>
          </div>
        </Panel>
        <Panel title={t('quickActions')}>
          <div className="grid gap-2">
            <Link to="/app/timetable"><Button variant="secondary" className="w-full justify-start"><CalendarDays size={16} />{t('timetable')}</Button></Link>
            <Link to="/app/courses"><Button variant="secondary" className="w-full justify-start"><BookOpen size={16} />{t('courses')}</Button></Link>
            <Link to="/app/students"><Button variant="secondary" className="w-full justify-start"><Users size={16} />{t('viewStudents')}</Button></Link>
            <Link to="/app/programs"><Button variant="ghost" className="w-full justify-start"><GraduationCap size={16} />{t('viewPrograms')}</Button></Link>
          </div>
        </Panel>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Panel title={t('studentRosterPreview')} description={t('studentRosterPreviewHint')} bodyClassName="p-0">
          {students.isLoading ? (
            <div className="p-5"><Skeleton className="h-40" /></div>
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {students.data?.content.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div>
                    <div className="font-semibold">{s.firstName} {s.lastName}</div>
                    <div className="text-xs text-[var(--text-muted)]">{s.studentNumber} · {s.programName ?? '—'}</div>
                  </div>
                  <Badge tone={s.status === 'ACTIVE' ? 'success' : 'muted'}>{s.status}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title={t('programs')} description={t('programsHint')}>
          {programs.isLoading ? <Skeleton className="h-40" /> : (
            <ul className="space-y-2">
              {(programs.data ?? []).slice(0, 5).map((p) => (
                <li key={p.id} className="rounded-2xl bg-[var(--bg)] px-4 py-3">
                  <div className="font-semibold">{p.name}</div>
                  <div className="text-xs text-[var(--text-muted)]">{p.code} · {p.departmentName}</div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </section>

      <JourneyPanel journey={journey} />
    </div>
  )
}
