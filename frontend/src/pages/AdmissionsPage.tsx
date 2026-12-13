import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { ClipboardList } from 'lucide-react'
import { api, type ApiResponse, type PageResponse } from '@/lib/api'
import { useAuth } from '@/auth/AuthContext'
import { PageHeader } from '@/components/ui/PageHeader'
import { Panel } from '@/components/ui/Panel'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { MetricCard } from '@/components/ui/MetricCard'

type AdmissionStats = {
  total: number
  pending: number
  underReview: number
  approved: number
  rejected: number
}

type AdmissionSummary = {
  id: string
  applicationNumber: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  status: string
  programName?: string
  facultyName?: string
  intakeTerm?: string
  submittedAt: string
}

type AdmissionDetail = AdmissionSummary & {
  programId?: string
  facultyId?: string
  notes?: string
  decisionReason?: string
  reviewedAt?: string
}

const STATUS_TABS = ['all', 'PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'] as const

function toneFor(status: string) {
  if (status === 'APPROVED') return 'approved' as const
  if (status === 'REJECTED' || status === 'WITHDRAWN') return 'rejected' as const
  if (status === 'UNDER_REVIEW') return 'info' as const
  return 'pending' as const
}

export function AdmissionsPage() {
  const { t } = useTranslation()
  const { hasPermission } = useAuth()
  const canWrite = hasPermission('ADMISSION_WRITE') || hasPermission('SYSTEM_CONFIG')
  const qc = useQueryClient()
  const [tab, setTab] = useState<(typeof STATUS_TABS)[number]>('all')
  const [q, setQ] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', notes: '' })

  const stats = useQuery({
    queryKey: ['admission-stats'],
    queryFn: async () => (await api.get<ApiResponse<AdmissionStats>>('/api/v1/admissions/stats')).data.data,
  })

  const list = useQuery({
    queryKey: ['admissions', tab, q],
    queryFn: async () =>
      (await api.get<ApiResponse<PageResponse<AdmissionSummary>>>('/api/v1/admissions', {
        params: { status: tab === 'all' ? undefined : tab, q: q || undefined, size: 50 },
      })).data.data,
  })

  const detail = useQuery({
    queryKey: ['admission', selectedId],
    enabled: !!selectedId,
    queryFn: async () => (await api.get<ApiResponse<AdmissionDetail>>(`/api/v1/admissions/${selectedId}`)).data.data,
  })

  const decide = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) =>
      (await api.post<ApiResponse<AdmissionDetail>>(`/api/v1/admissions/${id}/decide`, { status })).data.data,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admissions'] })
      void qc.invalidateQueries({ queryKey: ['admission-stats'] })
      void qc.invalidateQueries({ queryKey: ['admission', selectedId] })
      void qc.invalidateQueries({ queryKey: ['activity'] })
    },
  })

  const create = useMutation({
    mutationFn: async () =>
      (await api.post<ApiResponse<AdmissionDetail>>('/api/v1/admissions', {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone || undefined,
        notes: form.notes || undefined,
        intakeTerm: 'AY2026-27 SEM1',
      })).data.data,
    onSuccess: (created) => {
      setCreateOpen(false)
      setForm({ firstName: '', lastName: '', email: '', phone: '', notes: '' })
      setSelectedId(created.id)
      void qc.invalidateQueries({ queryKey: ['admissions'] })
      void qc.invalidateQueries({ queryKey: ['admission-stats'] })
    },
  })

  const counts = useMemo(() => ({
    all: stats.data?.total ?? 0,
    PENDING: stats.data?.pending ?? 0,
    UNDER_REVIEW: stats.data?.underReview ?? 0,
    APPROVED: stats.data?.approved ?? 0,
    REJECTED: stats.data?.rejected ?? 0,
  }), [stats.data])

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t('navAcademic')}
        title={t('admissions')}
        description={t('admissionsLiveHint')}
        actions={
          canWrite ? (
            <Button onClick={() => setCreateOpen((v) => !v)}>
              {createOpen ? t('cancel') : t('newApplication')}
            </Button>
          ) : undefined
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label={t('admissionTab_pending')} value={counts.PENDING} icon={ClipboardList} tone="brand" loading={stats.isLoading} />
        <MetricCard label={t('admissionTab_approved')} value={counts.APPROVED} icon={ClipboardList} tone="teal" loading={stats.isLoading} />
        <MetricCard label={t('underReview')} value={counts.UNDER_REVIEW} icon={ClipboardList} tone="indigo" loading={stats.isLoading} />
        <MetricCard label={t('admissionTab_rejected')} value={counts.REJECTED} icon={ClipboardList} tone="slate" loading={stats.isLoading} />
      </div>

      {createOpen && canWrite && (
        <Panel title={t('newApplication')} description={t('newApplicationHint')}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label={t('firstName')} value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
            <Input label={t('lastName')} value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
            <Input label={t('email')} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Input label={t('phone')} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <div className="sm:col-span-2">
              <Input label={t('notes')} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
          </div>
          <div className="mt-4">
            <Button
              disabled={create.isPending || !form.firstName || !form.lastName || !form.email}
              onClick={() => create.mutate()}
            >
              {create.isPending ? t('loading') : t('submitApplication')}
            </Button>
          </div>
        </Panel>
      )}

      <div className="-mx-1 flex gap-2 overflow-x-auto overscroll-x-contain px-1 pb-1">
        {STATUS_TABS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={`shrink-0 rounded-full border px-3 py-2 text-xs font-semibold transition ${
              tab === item
                ? 'border-brand-500 bg-brand-50 text-brand-800 dark:bg-brand-950 dark:text-brand-100'
                : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-muted)]'
            }`}
          >
            {item === 'all' ? t('admissionTab_all') : item === 'UNDER_REVIEW' ? t('underReview') : t(`admissionTab_${item.toLowerCase()}` as 'admissionTab_pending')} · {counts[item]}
          </button>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_0.85fr]">
        <Panel title={t('applicationQueue')} description={t('applicationQueueLiveHint')} bodyClassName="p-0">
          <div className="border-b border-[var(--border)] px-5 py-4">
            <Input
              label={t('search')}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t('admissionSearchPlaceholder')}
            />
          </div>
          {(list.data?.content.length ?? 0) === 0 ? (
            <EmptyState icon={ClipboardList} title={t('admissionsQueueEmpty')} description={t('admissionsQueueEmptyLiveHint')} />
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {list.data?.content.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`flex w-full items-start justify-between gap-3 px-5 py-4 text-left transition hover:bg-[var(--bg)] ${selectedId === item.id ? 'bg-[var(--bg)]' : ''}`}
                    onClick={() => setSelectedId(item.id)}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold tracking-[-0.01em]">{item.firstName} {item.lastName}</span>
                        <Badge tone={toneFor(item.status)}>{item.status}</Badge>
                      </div>
                      <div className="mt-1 text-xs text-[var(--text-muted)]">
                        {item.applicationNumber} · {item.email}
                      </div>
                      <div className="mt-1 text-xs text-[var(--text-muted)]">{item.programName || t('noProgramSelected')}</div>
                    </div>
                    <div className="shrink-0 text-[11px] text-[var(--text-muted)]">
                      {new Date(item.submittedAt).toLocaleDateString()}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title={t('applicantDetails')} description={t('applicantDetailsHint')}>
          {!selectedId && <p className="text-sm text-[var(--text-muted)]">{t('selectApplicantHint')}</p>}
          {selectedId && detail.isLoading && <p className="text-sm text-[var(--text-muted)]">{t('loading')}</p>}
          {detail.data && (
            <div className="space-y-4">
              <div>
                <div className="font-display text-xl font-bold tracking-[-0.03em]">
                  {detail.data.firstName} {detail.data.lastName}
                </div>
                <div className="mt-1 text-sm text-[var(--text-muted)]">{detail.data.applicationNumber}</div>
              </div>
              <div className="space-y-2 text-sm">
                <Row label={t('email')} value={detail.data.email} />
                <Row label={t('phone')} value={detail.data.phone} />
                <Row label={t('program')} value={detail.data.programName} />
                <Row label={t('faculty')} value={detail.data.facultyName} />
                <Row label={t('status')} value={detail.data.status} />
                <Row label={t('notes')} value={detail.data.notes} />
                <Row label={t('decisionReason')} value={detail.data.decisionReason} />
              </div>
              {canWrite && (
                <div className="flex flex-wrap gap-2 pt-2">
                  <Button variant="secondary" size="sm" disabled={decide.isPending} onClick={() => decide.mutate({ id: detail.data.id, status: 'UNDER_REVIEW' })}>
                    {t('markUnderReview')}
                  </Button>
                  <Button size="sm" disabled={decide.isPending} onClick={() => decide.mutate({ id: detail.data.id, status: 'APPROVED' })}>
                    {t('approve')}
                  </Button>
                  <Button variant="danger" size="sm" disabled={decide.isPending} onClick={() => decide.mutate({ id: detail.data.id, status: 'REJECTED' })}>
                    {t('reject')}
                  </Button>
                </div>
              )}
            </div>
          )}
        </Panel>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] py-2 last:border-0">
      <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">{label}</span>
      <span className="max-w-[60%] text-right font-medium">{value || '—'}</span>
    </div>
  )
}
