import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { api, type ApiResponse } from '@/lib/api'
import { useAuth } from '@/auth/AuthContext'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { PageHeader } from '@/components/ui/PageHeader'
import { Panel } from '@/components/ui/Panel'
import { Skeleton } from '@/components/ui/Skeleton'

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
  dateOfBirth?: string
  gender?: string
  nationality?: string
  city?: string
  country?: string
  emergencyContactName?: string
  emergencyContactPhone?: string
  emergencyContactRelation?: string
}

export function StudentDetailPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const { hasPermission } = useAuth()
  const canWrite = hasPermission('STUDENT_WRITE') || hasPermission('SYSTEM_CONFIG')
  const qc = useQueryClient()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({
    status: 'ACTIVE',
    city: '',
    country: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyContactRelation: '',
  })

  const { data, isLoading, isError } = useQuery({
    queryKey: ['student', id],
    enabled: !!id,
    queryFn: async () => {
      const res = await api.get<ApiResponse<StudentDetail>>(`/api/v1/students/${id}`)
      return res.data.data
    },
  })

  useEffect(() => {
    if (!data) return
    setForm({
      status: data.status,
      city: data.city ?? '',
      country: data.country ?? '',
      emergencyContactName: data.emergencyContactName ?? '',
      emergencyContactPhone: data.emergencyContactPhone ?? '',
      emergencyContactRelation: data.emergencyContactRelation ?? '',
    })
  }, [data])

  const update = useMutation({
    mutationFn: async () =>
      (await api.patch<ApiResponse<StudentDetail>>(`/api/v1/students/${id}`, form)).data.data,
    onSuccess: () => {
      setEditing(false)
      void qc.invalidateQueries({ queryKey: ['student', id] })
      void qc.invalidateQueries({ queryKey: ['students'] })
      void qc.invalidateQueries({ queryKey: ['activity'] })
    },
  })

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-56" />
          <Skeleton className="h-56" />
          <Skeleton className="h-56" />
        </div>
      </div>
    )
  }

  if (isError || !data) {
    return <p className="text-[var(--danger-text)]">{t('studentNotFound')}</p>
  }

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb={
          <Link to="/app/students" className="text-sm font-medium text-brand-600 hover:underline dark:text-brand-300">
            ← {t('backToStudents')}
          </Link>
        }
        title={`${data.firstName} ${data.lastName}`}
        description={`${data.studentNumber} · ${data.email}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={data.status === 'ACTIVE' ? 'success' : 'muted'}>{data.status}</Badge>
            {canWrite && !editing && (
              <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
                {t('editStudent')}
              </Button>
            )}
          </div>
        }
      />

      {editing && canWrite && (
        <Panel title={t('editStudent')} description={t('editStudentHint')}>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-[13px] font-semibold">{t('status')}</span>
              <select
                className="h-11 w-full rounded-[14px] border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 text-sm"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {['ACTIVE', 'INACTIVE', 'SUSPENDED', 'GRADUATED', 'WITHDRAWN'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
            <Input label={t('city')} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <Input label={t('country')} value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            <Input label={t('name')} value={form.emergencyContactName} onChange={(e) => setForm({ ...form, emergencyContactName: e.target.value })} />
            <Input label={t('phone')} value={form.emergencyContactPhone} onChange={(e) => setForm({ ...form, emergencyContactPhone: e.target.value })} />
            <Input label={t('relation')} value={form.emergencyContactRelation} onChange={(e) => setForm({ ...form, emergencyContactRelation: e.target.value })} />
          </div>
          <div className="mt-4 flex gap-2">
            <Button onClick={() => update.mutate()} disabled={update.isPending}>
              {update.isPending ? t('loading') : t('saveChanges')}
            </Button>
            <Button variant="ghost" onClick={() => setEditing(false)}>{t('cancel')}</Button>
          </div>
        </Panel>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title={t('academic')}>
          <Field label={t('program')} value={data.programName} />
          <Field label={t('department')} value={data.departmentName} />
          <Field label={t('faculty')} value={data.facultyName} />
          <Field label={t('campus')} value={data.campusName} />
          <Field label={t('enrollment')} value={data.enrollmentDate} />
          <Field label={t('expectedGraduation')} value={data.expectedGraduation} />
        </Panel>
        <Panel title={t('personal')}>
          <Field label={t('dateOfBirth')} value={data.dateOfBirth} />
          <Field label={t('gender')} value={data.gender} />
          <Field label={t('nationality')} value={data.nationality} />
          <Field label={t('city')} value={data.city} />
          <Field label={t('country')} value={data.country} />
        </Panel>
        <Panel title={t('emergencyContact')}>
          <Field label={t('name')} value={data.emergencyContactName} />
          <Field label={t('phone')} value={data.emergencyContactPhone} />
          <Field label={t('relation')} value={data.emergencyContactRelation} />
        </Panel>
      </div>
    </div>
  )
}

function Field({ label, value }: { label: string; value?: string }) {
  return (
    <div className="border-b border-[var(--border)] py-3 first:pt-0 last:border-0 last:pb-0">
      <div className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">{label}</div>
      <div className="mt-1 text-sm font-semibold">{value || '—'}</div>
    </div>
  )
}
