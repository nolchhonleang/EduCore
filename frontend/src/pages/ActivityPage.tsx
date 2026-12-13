import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Activity } from 'lucide-react'
import { api, type ApiResponse, type PageResponse } from '@/lib/api'
import { PageHeader } from '@/components/ui/PageHeader'
import { Panel } from '@/components/ui/Panel'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'

type ActivityItem = {
  id: string
  actorEmail?: string
  action: string
  resourceType: string
  resourceId?: string
  outcome: string
  changeSummary?: string
  createdAt: string
}

export function ActivityPage() {
  const { t } = useTranslation()
  const activity = useQuery({
    queryKey: ['activity'],
    queryFn: async () => (await api.get<ApiResponse<PageResponse<ActivityItem>>>('/api/v1/activity', { params: { size: 40 } })).data.data,
  })

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t('navGovernance')}
        title={t('activityFeed')}
        description={t('activityFeedHint')}
      />

      <Panel bodyClassName="p-0">
        {(activity.data?.content.length ?? 0) === 0 && !activity.isLoading ? (
          <EmptyState icon={Activity} title={t('noActivityYet')} description={t('noActivityYetHint')} />
        ) : (
          <ul className="divide-y divide-[var(--border)]">
            {activity.data?.content.map((item) => (
              <li key={item.id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold tracking-[-0.01em]">{item.action}</span>
                    <Badge tone={item.outcome === 'SUCCESS' ? 'success' : 'warning'}>{item.outcome}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-[var(--text-muted)]">
                    {item.changeSummary || `${item.resourceType}${item.resourceId ? ` · ${item.resourceId}` : ''}`}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">{item.actorEmail || t('systemActor')}</p>
                </div>
                <div className="shrink-0 text-xs text-[var(--text-muted)]">
                  {new Date(item.createdAt).toLocaleString()}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  )
}
