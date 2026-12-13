import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Navigate, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '@/auth/AuthContext'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

type FormValues = z.infer<typeof schema>

export function LoginPage() {
  const { t } = useTranslation()
  const { login, user, loading } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    // Leave credentials empty for safer defaults; demo accounts are listed below the form.
    defaultValues: { email: '', password: '' },
  })

  if (!loading && user) {
    return <Navigate to="/app" replace />
  }

  const onSubmit = form.handleSubmit(async (values) => {
    setError(null)
    try {
      await login(values.email, values.password)
      navigate('/app')
    } catch (err: unknown) {
      const axiosErr = err as { response?: { status?: number; data?: { message?: string } } }
      const apiMessage = axiosErr.response?.data?.message
      if (axiosErr.response?.status === 403 && apiMessage === 'Invalid CORS request') {
        setError('Login blocked by CORS. Open http://localhost:5173 or allow this origin on the API.')
      } else if (apiMessage) {
        setError(apiMessage)
      } else {
        setError(t('loginFailed'))
      }
    }
  })

  return (
    <div className="relative min-h-screen bg-[#0c1422]">
      <div className="absolute inset-0 bg-[linear-gradient(160deg,#0c1422_0%,#121c2e_55%,#0f1a2b_100%)]" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 70% 50% at 20% 10%, rgba(29,95,212,0.22), transparent), radial-gradient(ellipse 50% 40% at 90% 90%, rgba(15,118,110,0.12), transparent)',
        }}
      />

      <div className="relative mx-auto grid min-h-screen max-w-5xl items-center gap-8 px-4 py-8 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(2rem,env(safe-area-inset-top))] sm:gap-10 sm:py-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <section className="hidden text-white lg:block">
          <BrandLogo subtitle={t('campusOs')} />
          <h1 className="font-display mt-10 max-w-md text-[2.4rem] font-bold leading-[1.15] tracking-[-0.04em]">
            {t('loginHeroTitle')}
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-slate-300">{t('loginHeroCopy')}</p>
          <ul className="mt-8 space-y-2.5 text-sm text-slate-300">
            {[t('loginPillarAcademic'), t('loginPillarOps'), t('loginPillarGovernance')].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <form
          onSubmit={onSubmit}
          className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-[var(--shadow-md)] sm:p-8"
          noValidate
        >
          <div className="mb-6 lg:hidden">
            <BrandLogo tone="light" subtitle={t('campusOs')} size={40} />
          </div>

          <h2 className="font-display text-[1.55rem] font-bold tracking-[-0.03em] text-slate-900">{t('welcomeBack')}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{t('signInSubtitle')}</p>

          <div className="mt-6 space-y-4 [&_input]:border-slate-200 [&_input]:bg-white [&_input]:text-slate-900 [&_label>span]:text-slate-800">
            <Input label={t('email')} type="email" autoComplete="username" {...form.register('email')} error={form.formState.errors.email?.message} />
            <Input
              label={t('password')}
              type="password"
              autoComplete="current-password"
              {...form.register('password')}
              error={form.formState.errors.password?.message}
            />
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700" role="alert">
                {error}
              </div>
            )}
            <Button type="submit" className="w-full" size="lg" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? t('loading') : t('login')}
            </Button>
          </div>

          <div className="mt-6 border-t border-slate-200 pt-5 text-xs text-slate-500">
            <div className="font-semibold text-slate-800">{t('demoAccounts')}</div>
            <p className="mt-1.5">
              {t('demoPassword')}: <span className="font-semibold text-slate-800">EduCore@2026!</span>
            </p>
            <ul className="mt-3 space-y-1.5">
              <li>
                <span className="font-semibold text-slate-800">admin@educore.local</span> — {t('demoAdmin')}
              </li>
              <li>
                <span className="font-semibold text-slate-800">registrar@educore.local</span> — {t('demoRegistrar')}
              </li>
              <li>
                <span className="font-semibold text-slate-800">lecturer@educore.local</span> — {t('demoLecturer')}
              </li>
              <li>
                <span className="font-semibold text-slate-800">student@educore.local</span> — {t('demoStudent')}
              </li>
            </ul>
            <p className="mt-3 text-[11px] leading-relaxed text-slate-400">{t('demoAccountsMore')}</p>
          </div>
        </form>
      </div>
    </div>
  )
}
