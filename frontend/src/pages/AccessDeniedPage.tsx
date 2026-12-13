import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Panel } from '@/components/ui/Panel'
import { PageHeader } from '@/components/ui/PageHeader'

export function AccessDeniedPage() {
  const { t } = useTranslation()
  return (
    <div className="space-y-6">
      <PageHeader title={t('accessDenied')} description={t('accessDeniedHint')} />
      <Panel>
        <EmptyState
          icon={ShieldAlert}
          title={t('accessDenied')}
          description={t('accessDeniedBody')}
          action={
            <Link to="/app/workspace">
              <Button>{t('backToWorkspace')}</Button>
            </Link>
          }
        />
      </Panel>
    </div>
  )
}
