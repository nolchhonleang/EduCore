import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FileText } from 'lucide-react'
import { api, type ApiResponse, type PageResponse } from '@/lib/api'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAuth } from '@/auth/AuthContext'
import { PageHeader } from '@/components/ui/PageHeader'
import { Panel } from '@/components/ui/Panel'
import { EmptyState } from '@/components/ui/EmptyState'

type Category = { code: string; name: string; requiresApproval: boolean }
type Doc = {
  id: string
  title: string
  status: string
  sensitivity: string
  categoryCode: string
  categoryName: string
  currentVersion: number
  synthetic: boolean
  createdAt: string
}

export function DocumentsPage() {
  const { t } = useTranslation()
  const { hasPermission } = useAuth()
  const canManage = hasPermission('DOCUMENT_MANAGE') || hasPermission('SYSTEM_CONFIG')
  const canUpload = canManage || hasPermission('DOCUMENT_SELF')
  const qc = useQueryClient()
  const [title, setTitle] = useState('Synthetic admission transcript sample')
  const [categoryCode, setCategoryCode] = useState('ADMISSION')
  const [file, setFile] = useState<File | null>(null)

  const categories = useQuery({
    queryKey: ['doc-categories'],
    queryFn: async () => (await api.get<ApiResponse<Category[]>>('/api/v1/documents/categories')).data.data,
  })

  const docs = useQuery({
    queryKey: ['documents'],
    queryFn: async () => (await api.get<ApiResponse<PageResponse<Doc>>>('/api/v1/documents', { params: { size: 50 } })).data.data,
  })

  const upload = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error('Choose a file')
      const form = new FormData()
      form.append('categoryCode', categoryCode)
      form.append('title', title)
      form.append('description', 'Synthetic demonstration document — not an official credential')
      form.append('sensitivity', 'CONFIDENTIAL')
      form.append('file', file)
      return api.post('/api/v1/documents', form)
    },
    onSuccess: () => {
      setFile(null)
      void qc.invalidateQueries({ queryKey: ['documents'] })
    },
  })

  const approve = useMutation({
    mutationFn: async (id: string) => api.post(`/api/v1/documents/${id}/approve`, null, { params: { approve: true, reason: 'Synthetic sample approved for demo' } }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['documents'] }),
  })

  async function download(id: string, titleHint: string) {
    const res = await api.get(`/api/v1/documents/${id}/download`, { responseType: 'blob' })
    const url = URL.createObjectURL(res.data)
    const a = document.createElement('a')
    a.href = url
    a.download = titleHint || 'educore-document'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={t('navServices')} title={t('documents')} description={t('documentsHint')} />

      {canUpload && (
        <Panel title={t('uploadSyntheticDocument')} description={t('uploadSyntheticHint')}>
          <div className="grid gap-4 md:grid-cols-2">
            <Input label={t('title')} value={title} onChange={(e) => setTitle(e.target.value)} />
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium">{t('category')}</span>
              <select
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 outline-none focus:border-brand-500 focus:ring-2 focus:ring-[var(--ring)]"
                value={categoryCode}
                onChange={(e) => setCategoryCode(e.target.value)}
              >
                {categories.data?.map((c) => (
                  <option key={c.code} value={c.code}>{c.name}</option>
                ))}
              </select>
            </label>
            <label className="block space-y-1.5 text-sm md:col-span-2">
              <span className="font-medium">{t('fileTypesHint')}</span>
              <input type="file" className="block w-full text-sm" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            </label>
          </div>
          <Button className="mt-4" onClick={() => upload.mutate()} disabled={!file || upload.isPending}>
            {upload.isPending ? t('uploading') : t('upload')}
          </Button>
          {upload.isError && <p className="mt-2 text-sm text-[var(--danger-text)]">{t('uploadFailed')}</p>}
        </Panel>
      )}

      <Panel bodyClassName="p-0">
        <div className="table-scroll -mx-1 overflow-x-auto overscroll-x-contain px-1 sm:mx-0 sm:px-0">
          <table className="data-table min-w-[520px] text-left text-sm md:min-w-full">
            <thead>
              <tr>
                <th>{t('document')}</th>
                <th className="hidden sm:table-cell">{t('category')}</th>
                <th>{t('status')}</th>
                <th>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {docs.data?.content.length === 0 && (
                <tr>
                  <td colSpan={4}>
                    <EmptyState icon={FileText} title={t('noDocuments')} description={t('noDocumentsHint')} />
                  </td>
                </tr>
              )}
              {docs.data?.content.map((doc) => (
                <tr key={doc.id}>
                  <td>
                    <div className="font-semibold">{doc.title}</div>
                    <div className="text-xs text-[var(--text-muted)]">
                      v{doc.currentVersion} · {doc.sensitivity}{doc.synthetic ? ` · ${t('synthetic')}` : ''}
                      <span className="sm:hidden"> · {doc.categoryName}</span>
                    </div>
                  </td>
                  <td className="hidden sm:table-cell">{doc.categoryName}</td>
                  <td>
                    <Badge
                      tone={
                        doc.status === 'APPROVED'
                          ? 'approved'
                          : doc.status === 'REJECTED'
                            ? 'rejected'
                            : doc.status === 'PENDING_REVIEW'
                              ? 'pending'
                              : 'warning'
                      }
                    >
                      {doc.status}
                    </Badge>
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-2">
                      {(doc.status === 'APPROVED' || canManage) && (
                        <Button size="sm" variant="secondary" className="min-h-10" onClick={() => void download(doc.id, doc.title)}>{t('download')}</Button>
                      )}
                      {canManage && doc.status === 'PENDING_REVIEW' && (
                        <Button size="sm" className="min-h-10" onClick={() => approve.mutate(doc.id)}>{t('approve')}</Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}
