import { useId } from 'react'
import { cn } from '@/lib/utils'

type Props = {
  className?: string
  markClassName?: string
  showWordmark?: boolean
  subtitle?: string
  compact?: boolean
  size?: number
  /** dark = white wordmark (sidebar/hero); light = ink wordmark (login card) */
  tone?: 'dark' | 'light'
}

/** EduCore brand mark — vector logo for crisp UI at any size. */
export function BrandLogo({
  className,
  markClassName,
  showWordmark = true,
  subtitle = 'Campus OS',
  compact = false,
  size,
  tone = 'dark',
}: Props) {
  const uid = useId().replace(/:/g, '')
  const markSize = size ?? (compact ? 36 : 44)
  const frame = `ecFrame-${uid}`
  const blue = `ecBlue-${uid}`
  const teal = `ecTeal-${uid}`
  const cap = `ecCap-${uid}`
  return (
    <div className={cn('flex min-w-0 items-center gap-3', className)}>
      <svg
        width={markSize}
        height={markSize}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn('shrink-0 drop-shadow-[0_8px_18px_rgba(29,95,212,0.35)]', markClassName)}
        aria-hidden
      >
        <defs>
          <linearGradient id={frame} x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
            <stop stopColor="#1A2740" />
            <stop offset="1" stopColor="#0B1220" />
          </linearGradient>
          <linearGradient id={blue} x1="14" y1="18" x2="34" y2="52" gradientUnits="userSpaceOnUse">
            <stop stopColor="#5B97F5" />
            <stop offset="1" stopColor="#1D5FD4" />
          </linearGradient>
          <linearGradient id={teal} x1="30" y1="22" x2="52" y2="52" gradientUnits="userSpaceOnUse">
            <stop stopColor="#2DD4BF" />
            <stop offset="1" stopColor="#0F766E" />
          </linearGradient>
          <linearGradient id={cap} x1="18" y1="12" x2="46" y2="28" gradientUnits="userSpaceOnUse">
            <stop stopColor="#93C5FD" />
            <stop offset="1" stopColor="#2563EB" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill={`url(#${frame})`} />
        <rect x="1.5" y="1.5" width="61" height="61" rx="14.5" stroke="rgba(147,197,253,0.28)" strokeWidth="1.5" />
        <path d="M16 23L32 13.5 48 23 32 31.2 16 23Z" fill={`url(#${cap})`} />
        <path
          d="M43.5 25v5.8c0 1.4-5.1 2.5-11.5 2.5S20.5 32.2 20.5 30.8V25"
          stroke="#DBEAFE"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path d="M46.5 24.2v7.5" stroke="#93C5FD" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="46.5" cy="33" r="2" fill="#F8FAFC" />
        <path d="M32 32c-3.6 1.8-10 3.8-14.8 4.2V52c5.2-.6 11.2-2.8 14.8-5.2V32Z" fill={`url(#${blue})`} />
        <path d="M32 32c3.6 1.8 10 3.8 14.8 4.2V52c-5.2-.6-11.2-2.8-14.8-5.2V32Z" fill={`url(#${teal})`} />
        <path d="M32 32.2v14.8" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M20 39h8.2M20.6 43.2h6.8M21.4 47.2h5" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M35.8 39H44M36.6 43.2h6.8M37.4 47.2h5" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      {showWordmark && (
        <div className="min-w-0">
          <div
            className={cn(
              'font-display truncate text-base font-bold tracking-[-0.035em]',
              tone === 'light' ? 'text-slate-900' : 'text-white',
            )}
          >
            EduCore
          </div>
          {subtitle ? (
            <div
              className={cn(
                'truncate text-[10px] font-bold uppercase tracking-[0.14em]',
                tone === 'light' ? 'text-slate-500' : 'text-[var(--sidebar-muted)]',
              )}
            >
              {subtitle}
            </div>
          ) : null}
        </div>
      )}
    </div>
  )
}
