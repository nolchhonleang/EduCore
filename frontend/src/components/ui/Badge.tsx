import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'

const tones: Record<string, string> = {
  default: 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-200',
  success: 'bg-[var(--success-bg)] text-[var(--success-text)]',
  warning: 'bg-[var(--warning-bg)] text-[var(--warning-text)]',
  danger: 'bg-[var(--danger-bg)] text-[var(--danger-text)]',
  info: 'bg-[var(--info-bg)] text-[var(--info-text)]',
  muted: 'bg-[var(--bg-muted)] text-[var(--text-muted)]',
  pending: 'bg-[var(--pending-bg)] text-[var(--pending-text)]',
  approved: 'bg-[var(--approved-bg)] text-[var(--approved-text)]',
  rejected: 'bg-[var(--rejected-bg)] text-[var(--rejected-text)]',
}

export function Badge({
  children,
  tone = 'default',
  className,
}: {
  children: ReactNode
  tone?: keyof typeof tones
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-[0.02em]',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
