import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="rounded-2xl border border-[var(--border)] bg-[linear-gradient(180deg,var(--bg-elevated),var(--bg))] p-3.5 text-[var(--text-muted)] shadow-[var(--shadow-sm)]">
        <Icon size={22} strokeWidth={1.75} />
      </div>
      <h3 className="font-display mt-4 text-base font-bold tracking-[-0.03em]">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[var(--text-muted)]">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
