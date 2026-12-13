import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { BookOpen, Building2, GraduationCap } from 'lucide-react'
import { api, type ApiResponse } from '@/lib/api'
import { PageHeader } from '@/components/ui/PageHeader'
import { Panel } from '@/components/ui/Panel'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'

type Faculty = { id: string; code: string; name: string; description?: string; status: string }
type Program = { id: string; code: string; name: string; description?: string; totalCredits: number; status: string; departmentName: string }
type Lecturer = { id: string; title?: string; firstName: string; lastName: string; email: string; specialization?: string; departmentName: string; status: string }

export function FacultiesPage() {
  const { t } = useTranslation()
  const { data = [], isLoading } = useQuery({
    queryKey: ['faculties'],
    queryFn: async () => (await api.get<ApiResponse<Faculty[]>>('/api/v1/faculties')).data.data,
  })

  return (
    <ListPage title={t('faculties')} description={t('facultiesHint')} loading={isLoading}>
      {data.length === 0 ? (
        <EmptyState icon={Building2} title={t('noResults')} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.map((item) => (
            <article key={item.id} className="surface-card surface-card-hover fade-rise p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-brand-600">{item.code}</div>
                <Badge tone={item.status === 'ACTIVE' ? 'success' : 'muted'}>{item.status}</Badge>
              </div>
              <h2 className="font-display mt-2.5 text-lg font-bold tracking-[-0.03em]">{item.name}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{item.description || t('noDescription')}</p>
            </article>
          ))}
        </div>
      )}
    </ListPage>
  )
}

export function ProgramsPage() {
  const { t } = useTranslation()
  const { data = [], isLoading } = useQuery({
    queryKey: ['programs'],
    queryFn: async () => (await api.get<ApiResponse<Program[]>>('/api/v1/programs')).data.data,
  })

  return (
    <ListPage title={t('programs')} description={t('programsHint')} loading={isLoading}>
      <Panel bodyClassName="p-0">
        {data.length === 0 ? (
          <EmptyState icon={GraduationCap} title={t('noResults')} />
        ) : (
          <div className="table-scroll -mx-1 overflow-x-auto overscroll-x-contain px-1 sm:mx-0 sm:px-0">
            <table className="data-table min-w-[480px] text-left text-sm md:min-w-full">
              <thead>
                <tr>
                  <th>{t('code')}</th>
                  <th>{t('program')}</th>
                  <th className="hidden sm:table-cell">{t('department')}</th>
                  <th>{t('credits')}</th>
                  <th>{t('status')}</th>
                </tr>
              </thead>
              <tbody>
                {data.map((item) => (
                  <tr key={item.id}>
                    <td className="font-semibold">{item.code}</td>
                    <td>
                      <div className="font-medium">{item.name}</div>
                      <div className="text-xs text-[var(--text-muted)] sm:hidden">{item.departmentName}</div>
                    </td>
                    <td className="hidden sm:table-cell">{item.departmentName}</td>
                    <td className="tabular-nums">{item.totalCredits}</td>
                    <td><Badge tone="success">{item.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </ListPage>
  )
}

export function LecturersPage() {
  const { t } = useTranslation()
  const { data = [], isLoading } = useQuery({
    queryKey: ['lecturers'],
    queryFn: async () => (await api.get<ApiResponse<Lecturer[]>>('/api/v1/lecturers')).data.data,
  })

  return (
    <ListPage title={t('lecturers')} description={t('lecturersHint')} loading={isLoading}>
      {data.length === 0 ? (
        <EmptyState icon={BookOpen} title={t('noResults')} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((item) => (
            <article key={item.id} className="surface-card p-5">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-lg font-bold tracking-tight">
                  {item.title ? `${item.title} ` : ''}{item.firstName} {item.lastName}
                </h2>
                <Badge tone={item.status === 'ACTIVE' ? 'success' : 'muted'}>{item.status}</Badge>
              </div>
              <p className="mt-1 text-sm text-[var(--text-muted)]">{item.email}</p>
              <p className="mt-3 text-sm">{item.specialization || t('noDescription')}</p>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">{item.departmentName}</p>
            </article>
          ))}
        </div>
      )}
    </ListPage>
  )
}

function ListPage({
  title,
  description,
  loading,
  children,
}: {
  title: string
  description?: string
  loading: boolean
  children: ReactNode
}) {
  const { t } = useTranslation()
  return (
    <div className="space-y-6">
      <PageHeader eyebrow={t('navAcademic')} title={title} description={description} />
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
        </div>
      ) : (
        children
      )}
    </div>
  )
}
