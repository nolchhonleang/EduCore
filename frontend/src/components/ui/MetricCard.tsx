import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export function MetricCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'brand',
  loading,
  className,
}: {
  label: string
  value?: number | string
  hint?: string
  icon: LucideIcon
  tone?: 'brand' | 'teal' | 'indigo' | 'slate'
  loading?: boolean
  className?: string
}) {
  const tones = {
    brand: 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-200',
    teal: 'bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200',
    indigo: 'bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-200',
    slate: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
  }

  return (
    <article className={cn('surface-card surface-card-hover fade-rise overflow-hidden p-5', className)}>
      <div className="absolute inset-y-0 left-0 w-[3px] bg-gradient-to-b from-brand-400 via-brand-500 to-teal-600 opacity-90" aria-hidden />
      <div className="pointer-events-none absolute -right-6 -top-8 h-24 w-24 rounded-full bg-brand-400/10 blur-2xl" aria-hidden />
      <div className="relative flex items-start justify-between gap-3 pl-1">
        <div className="min-w-0">
          <div className="eyebrow">{label}</div>
          <div className="font-display mt-2.5 text-[1.9rem] font-bold tracking-[-0.05em] tabular-nums">
            {loading ? '—' : typeof value === 'number' ? value.toLocaleString() : (value ?? '—')}
          </div>
          {hint && <div className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">{hint}</div>}
        </div>
        <div className={cn('rounded-2xl border border-[var(--glass-border)] p-2.5 shadow-[var(--shadow-sm)] backdrop-blur-sm', tones[tone])} aria-hidden>
          <Icon size={18} strokeWidth={2.1} />
        </div>
      </div>
    </article>
  )
}
