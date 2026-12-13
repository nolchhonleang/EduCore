import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Users } from 'lucide-react'
import { api, type ApiResponse, type PageResponse } from '@/lib/api'
import { useAuth } from '@/auth/AuthContext'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { PageHeader } from '@/components/ui/PageHeader'
import { Panel } from '@/components/ui/Panel'
import { EmptyState } from '@/components/ui/EmptyState'

type StudentSummary = {
  id: string
  studentNumber: string
  firstName: string
  lastName: string
  email: string
  status: string
  programName?: string
  facultyName?: string
  enrollmentDate?: string
}

type Program = { id: string; name: string; code: string }

export function StudentsPage() {
  const { t } = useTranslation()
  const { hasPermission } = useAuth()
  const canWrite = hasPermission('STUDENT_WRITE') || hasPermission('SYSTEM_CONFIG')
  const qc = useQueryClient()
  const [q, setQ] = useState('')
  const [debouncedQ, setDebouncedQ] = useState('')
  const [page, setPage] = useState(0)
  const [createOpen, setCreateOpen] = useState(false)
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    programId: '',
    city: '',
    country: 'Cambodia',
  })

  useEffect(() => {
    const handle = window.setTimeout(() => {
      setDebouncedQ(q.trim())
      setPage(0)
    }, 300)
    return () => window.clearTimeout(handle)
  }, [q])

  const { data, isLoading, isError } = useQuery({
    queryKey: ['students', debouncedQ, page],
    queryFn: async () => {
      const res = await api.get<ApiResponse<PageResponse<StudentSummary>>>('/api/v1/students', {
        params: { q: debouncedQ || undefined, page, size: 10 },
      })
      return res.data.data
    },
  })

  const programs = useQuery({
    queryKey: ['programs'],
    enabled: createOpen,
    queryFn: async () => (await api.get<ApiResponse<Program[]>>('/api/v1/programs')).data.data,
  })

  const create = useMutation({
    mutationFn: async () =>
      (await api.post<ApiResponse<StudentSummary>>('/api/v1/students', {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        programId: form.programId || undefined,
        city: form.city || undefined,
        country: form.country || undefined,
      })).data.data,
    onSuccess: () => {
      setCreateOpen(false)
      setForm({ firstName: '', lastName: '', email: '', programId: '', city: '', country: 'Cambodia' })
      void qc.invalidateQueries({ queryKey: ['students'] })
      void qc.invalidateQueries({ queryKey: ['activity'] })
      void qc.invalidateQueries({ queryKey: ['executive-dashboard'] })
    },
  })

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t('navAcademic')}
        title={t('students')}
        description={t('studentsPageHint')}
        actions={
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-end">
            <div className="w-full sm:w-80">
              <Input
                label={t('searchStudents')}
                hint={t('studentSearchHint')}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t('studentSearchPlaceholder')}
              />
            </div>
            {canWrite && (
              <Button onClick={() => setCreateOpen((v) => !v)}>
                {createOpen ? t('cancel') : t('addStudent')}
              </Button>
            )}
          </div>
        }
      />

      {createOpen && canWrite && (
        <Panel title={t('addStudent')} description={t('addStudentHint')}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label={t('firstName')} value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
            <Input label={t('lastName')} value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
            <Input label={t('email')} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <label className="block space-y-1.5">
              <span className="text-[13px] font-semibold">{t('program')}</span>
              <select
                className="h-11 w-full rounded-[14px] border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 text-sm"
                value={form.programId}
                onChange={(e) => setForm({ ...form, programId: e.target.value })}
              >
                <option value="">{t('noProgramSelected')}</option>
                {programs.data?.map((p) => (
                  <option key={p.id} value={p.id}>{p.code} — {p.name}</option>
                ))}
              </select>
            </label>
            <Input label={t('city')} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <Input label={t('country')} value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
          </div>
          <div className="mt-4">
            <Button
              disabled={create.isPending || !form.firstName || !form.lastName || !form.email}
              onClick={() => create.mutate()}
            >
              {create.isPending ? t('loading') : t('createStudent')}
            </Button>
            {create.isError && <p className="mt-2 text-sm text-[var(--danger-text)]">{t('createStudentFailed')}</p>}
          </div>
        </Panel>
      )}

      <Panel bodyClassName="p-0">
        {isError && (
          <div className="px-5 py-4 text-sm text-[var(--danger-text)]">{t('studentsLoadError')}</div>
        )}
        <div className="table-scroll -mx-1 overflow-x-auto overscroll-x-contain px-1 sm:mx-0 sm:px-0">
          <table className="data-table min-w-[520px] text-left text-sm md:min-w-full">
            <thead>
              <tr>
                <th>{t('studentNumber')}</th>
                <th>{t('name')}</th>
                <th className="hidden md:table-cell">{t('program')}</th>
                <th className="hidden lg:table-cell">{t('faculty')}</th>
                <th>{t('status')}</th>
                <th>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[var(--text-muted)]">{t('loading')}</td>
                </tr>
              )}
              {!isLoading && data?.content.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <EmptyState icon={Users} title={t('noResults')} description={t('studentsEmptyHint')} />
                  </td>
                </tr>
              )}
              {data?.content.map((student) => (
                <tr key={student.id}>
                  <td className="font-semibold tabular-nums">{student.studentNumber}</td>
                  <td>
                    <div className="font-medium">{student.firstName} {student.lastName}</div>
                    <div className="max-w-[12rem] truncate text-xs text-[var(--text-muted)] sm:max-w-none">{student.email}</div>
                  </td>
                  <td className="hidden md:table-cell">{student.programName ?? '—'}</td>
                  <td className="hidden lg:table-cell">{student.facultyName ?? '—'}</td>
                  <td>
                    <Badge tone={student.status === 'ACTIVE' ? 'success' : 'muted'}>{student.status}</Badge>
                  </td>
                  <td>
                    <Link to={`/app/students/${student.id}`} className="inline-flex min-h-10 items-center font-semibold text-brand-600 hover:underline dark:text-brand-300">
                      {t('view')}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-3 border-t border-[var(--border)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="text-xs text-[var(--text-muted)]">
            {data ? t('totalRecords', { count: data.totalElements }) : ''}
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" className="min-h-10 flex-1 sm:flex-none" disabled={!data || data.first} onClick={() => setPage((p) => p - 1)}>
              {t('previous')}
            </Button>
            <Button variant="secondary" size="sm" className="min-h-10 flex-1 sm:flex-none" disabled={!data || data.last} onClick={() => setPage((p) => p + 1)}>
              {t('next')}
            </Button>
          </div>
        </div>
      </Panel>
    </div>
  )
}
