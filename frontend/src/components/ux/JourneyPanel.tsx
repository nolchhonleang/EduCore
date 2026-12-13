import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight } from 'lucide-react'
import type { RoleJourney } from '@/ux/journeys'
import { Button } from '@/components/ui/Button'
import { Panel } from '@/components/ui/Panel'

export function JourneyPanel({ journey }: { journey: RoleJourney }) {
  const { t } = useTranslation()

  return (
    <Panel title={t(journey.titleKey)} description={t(journey.goalKey)}>
      <ol className="space-y-0">
        {journey.steps.map((step, index) => {
          const available = step.status === 'available'
          const isLast = index === journey.steps.length - 1
          return (
            <li key={step.id} className="relative flex gap-4">
              <div className="flex w-6 flex-col items-center">
                <span
                  className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    available
                      ? 'bg-brand-600 text-white'
                      : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)]'
                  }`}
                >
                  {index + 1}
                </span>
                {!isLast && <span className="mt-1 w-px flex-1 bg-[var(--border)]" aria-hidden />}
              </div>
              <div className={`min-w-0 flex-1 pb-5 ${isLast ? 'pb-0' : ''}`}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="font-semibold tracking-[-0.015em]">{t(step.labelKey)}</div>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--text-muted)]">{t(step.descriptionKey)}</p>
                    {!available && (
                      <p className="mt-1.5 text-xs font-medium text-[var(--warning-text)]">{t('statusPlanned')}</p>
                    )}
                  </div>
                  {available && step.to && (
                    <Link to={step.to} className="shrink-0">
                      <Button variant={index === 0 ? 'primary' : 'secondary'} size="sm">
                        {t(step.actionKey ?? 'open')}
                        <ArrowRight size={14} />
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </Panel>
  )
}
