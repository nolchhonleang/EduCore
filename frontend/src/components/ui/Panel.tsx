import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function Panel({
  title,
  description,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title?: string
  description?: string
  actions?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
}) {
  return (
    <section className={cn('surface-card relative overflow-hidden', className)}>
      {(title || actions) && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] px-5 py-4 md:px-6">
          <div className="min-w-0">
            {title && <h2 className="section-title">{title}</h2>}
            {description && <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--text-muted)]">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      <div className={cn('relative', bodyClassName ?? 'p-5 md:p-6')}>{children}</div>
    </section>
  )
}
