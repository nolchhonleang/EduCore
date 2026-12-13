import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { cn } from '@/lib/utils'
import type { UserMe } from '@/types/auth'

export function UserAvatar({
  user,
  className,
  size = 'md',
}: {
  user: Pick<UserMe, 'displayName' | 'hasAvatar' | 'avatarUpdatedAt'> | null | undefined
  className?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
}) {
  const [src, setSrc] = useState<string | null>(null)
  const initials = (user?.displayName ?? 'U')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('') || 'U'

  useEffect(() => {
    if (!user?.hasAvatar) {
      setSrc(null)
      return
    }
    let objectUrl: string | null = null
    let cancelled = false
    void api
      .get('/api/v1/auth/me/avatar', {
        responseType: 'blob',
        params: user.avatarUpdatedAt ? { v: user.avatarUpdatedAt } : undefined,
      })
      .then((res) => {
        if (cancelled) return
        objectUrl = URL.createObjectURL(res.data)
        setSrc(objectUrl)
      })
      .catch(() => {
        if (!cancelled) setSrc(null)
      })
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [user?.hasAvatar, user?.avatarUpdatedAt])

  const sizes = {
    sm: 'h-8 w-8 text-[10px]',
    md: 'h-10 w-10 text-xs',
    lg: 'h-16 w-16 text-lg',
    xl: 'h-24 w-24 text-2xl',
  }

  return (
    <div
      className={cn(
        'relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-brand-500 to-teal-700 font-bold text-white shadow-[var(--shadow-sm)]',
        sizes[size],
        className,
      )}
      aria-hidden={!src}
    >
      {src ? (
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  )
}
