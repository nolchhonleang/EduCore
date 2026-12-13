import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function PageHeader({
  title,
  description,
  actions,
  breadcrumb,
  eyebrow,
  className,
}: {
  title: string
  description?: string
  actions?: ReactNode
  breadcrumb?: ReactNode
  eyebrow?: string
  className?: string
}) {
  return (
    <div className={cn('fade-rise flex flex-col gap-3 sm:gap-4 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="min-w-0 space-y-1.5">
        {breadcrumb}
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1 className="page-title text-balance break-words">{title}</h1>
        {description && (
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-muted)] text-pretty">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:w-auto sm:justify-end">{actions}</div>
      )}
    </div>
  )
}
