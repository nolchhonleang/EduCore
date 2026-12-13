import { cn } from '@/lib/utils'
import type { InputHTMLAttributes } from 'react'

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label?: string
  hint?: string
  error?: string
}

export function Input({ className, label, hint, error, id, ...props }: Props) {
  const inputId = id ?? props.name
  return (
    <label className="block space-y-1.5">
      {label && (
        <span className="text-[13px] font-semibold tracking-[-0.01em] text-[var(--text)]">
          {label}
          {props.required ? <span className="ml-0.5 text-danger">*</span> : null}
        </span>
      )}
      <input
        id={inputId}
        className={cn(
          'h-11 w-full rounded-[14px] border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 text-sm text-[var(--text)] shadow-[var(--shadow-sm)] placeholder:text-[var(--text-muted)] outline-none transition duration-150 focus:border-brand-500 focus:ring-4 focus:ring-[var(--ring)] disabled:cursor-not-allowed disabled:opacity-60',
          error && 'border-danger focus:border-danger focus:ring-red-500/15',
          className,
        )}
        aria-invalid={!!error}
        aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
        {...props}
      />
      {hint && !error && (
        <span id={`${inputId}-hint`} className="text-xs text-[var(--text-muted)]">
          {hint}
        </span>
      )}
      {error && (
        <span id={`${inputId}-error`} className="text-xs text-danger" role="alert">
          {error}
        </span>
      )}
    </label>
  )
}
