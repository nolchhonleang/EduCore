import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { FileCheck2 } from 'lucide-react'
import { api, type ApiResponse, type PageResponse } from '@/lib/api'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/auth/AuthContext'
import { PageHeader } from '@/components/ui/PageHeader'
import { Panel } from '@/components/ui/Panel'
import { MetricCard } from '@/components/ui/MetricCard'
import { EmptyState } from '@/components/ui/EmptyState'

type Finding = {
  id: string
  checkCode: string
  severity: string
  resourceType: string
  resourceId?: string
  title: string
  details: string
  status: string
  detectedAt: string
}

type Summary = { openFindings: number; resolvedFindings: number; totalFindings: number }
type Ownership = { resourceType: string; action: string; requiredPermission: string; description?: string }

export function DataQualityPage() {
  const { t } = useTranslation()
  const { hasPermission } = useAuth()
  const qc = useQueryClient()
  const canManage = hasPermission('DATA_QUALITY_MANAGE') || hasPermission('SYSTEM_CONFIG')

  const summary = useQuery({
    queryKey: ['dq-summary'],
    queryFn: async () => (await api.get<ApiResponse<Summary>>('/api/v1/governance/data-quality/summary')).data.data,
  })

  const findings = useQuery({
    queryKey: ['dq-findings'],
    queryFn: async () => (await api.get<ApiResponse<PageResponse<Finding>>>('/api/v1/governance/data-quality/findings', { params: { status: 'OPEN', size: 50 } })).data.data,
  })

  const ownership = useQuery({
    queryKey: ['ownership-policies'],
    queryFn: async () => (await api.get<ApiResponse<Ownership[]>>('/api/v1/governance/ownership-policies')).data.data,
  })

  const run = useMutation({
    mutationFn: async () => (await api.post<ApiResponse<{ findingsCreated: number }>>('/api/v1/governance/data-quality/run')).data.data,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['dq-summary'] })
      void qc.invalidateQueries({ queryKey: ['dq-findings'] })
    },
  })

  const resolve = useMutation({
    mutationFn: async (id: string) => api.post(`/api/v1/governance/data-quality/findings/${id}/resolve`, null, { params: { note: 'Reviewed by administrator' } }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['dq-summary'] })
      void qc.invalidateQueries({ queryKey: ['dq-findings'] })
    },
  })

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t('navGovernance')}
        title={t('dataQuality')}
        description={t('dataQualityHint')}
        actions={
          canManage ? (
            <Button onClick={() => run.mutate()} disabled={run.isPending}>
              {run.isPending ? t('scanning') : t('runQualityScan')}
            </Button>
          ) : undefined
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard label={t('openFindings')} value={summary.data?.openFindings} icon={FileCheck2} tone="brand" loading={summary.isLoading} />
        <MetricCard label={t('resolvedFindings')} value={summary.data?.resolvedFindings} icon={FileCheck2} tone="teal" loading={summary.isLoading} />
        <MetricCard label={t('totalFindings')} value={summary.data?.totalFindings} icon={FileCheck2} tone="slate" loading={summary.isLoading} />
      </div>

      <Panel title={t('openFindings')} bodyClassName="p-0">
        <div className="table-scroll -mx-1 overflow-x-auto overscroll-x-contain px-1 sm:mx-0 sm:px-0">
          <table className="data-table min-w-[560px] text-left text-sm md:min-w-full">
            <thead>
              <tr>
                <th>{t('severity')}</th>
                <th className="hidden md:table-cell">{t('check')}</th>
                <th>{t('finding')}</th>
                <th>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {findings.data?.content.length === 0 && (
                <tr>
                  <td colSpan={4}>
                    <EmptyState icon={FileCheck2} title={t('noOpenFindings')} description={t('noOpenFindingsHint')} />
                  </td>
                </tr>
              )}
              {findings.data?.content.map((f) => (
                <tr key={f.id}>
                  <td><Badge tone={severityTone(f.severity)}>{f.severity}</Badge></td>
                  <td className="hidden font-mono text-xs md:table-cell">{f.checkCode}</td>
                  <td>
                    <div className="font-semibold">{f.title}</div>
                    <div className="mt-1 text-xs text-[var(--text-muted)]">{f.details}</div>
                    <div className="mt-1 font-mono text-[10px] text-[var(--text-muted)] md:hidden">{f.checkCode}</div>
                  </td>
                  <td>
                    {canManage && (
                      <Button size="sm" variant="secondary" className="min-h-10" onClick={() => resolve.mutate(f.id)} disabled={resolve.isPending}>
                        {t('resolve')}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title={t('ownershipMatrix')} description={t('ownershipMatrixHint')} bodyClassName="p-0">
        <div className="table-scroll -mx-1 overflow-x-auto overscroll-x-contain px-1 sm:mx-0 sm:px-0">
          <table className="data-table min-w-[640px] text-left text-sm md:min-w-full">
            <thead>
              <tr>
                <th>{t('resource')}</th>
                <th>{t('action')}</th>
                <th>{t('permission')}</th>
                <th className="hidden lg:table-cell">{t('rule')}</th>
              </tr>
            </thead>
            <tbody>
              {ownership.data?.map((row, idx) => (
                <tr key={`${row.resourceType}-${row.action}-${idx}`}>
                  <td className="font-medium">{row.resourceType}</td>
                  <td>{row.action}</td>
                  <td className="font-mono text-xs">{row.requiredPermission}</td>
                  <td className="hidden text-[var(--text-muted)] lg:table-cell">{row.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}

function severityTone(severity: string): 'danger' | 'warning' | 'muted' | 'default' {
  if (severity === 'CRITICAL' || severity === 'HIGH') return 'danger'
  if (severity === 'MEDIUM') return 'warning'
  if (severity === 'LOW') return 'muted'
  return 'default'
}
