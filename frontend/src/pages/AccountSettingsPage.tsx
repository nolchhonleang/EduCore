import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Camera, KeyRound, Save, Trash2, UserRound } from 'lucide-react'
import { useAuth } from '@/auth/AuthContext'
import { UserAvatar } from '@/components/ui/UserAvatar'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { PageHeader } from '@/components/ui/PageHeader'
import { Panel } from '@/components/ui/Panel'
import { api, type ApiResponse } from '@/lib/api'
import type { UserMe } from '@/types/auth'

export function AccountSettingsPage() {
  const { t, i18n } = useTranslation()
  const { user, refreshMe } = useAuth()
  const fileRef = useRef<HTMLInputElement>(null)

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [phone, setPhone] = useState('')
  const [locale, setLocale] = useState('en')
  const [theme, setTheme] = useState('system')
  const [profileMsg, setProfileMsg] = useState<string | null>(null)
  const [profileError, setProfileError] = useState<string | null>(null)
  const [savingProfile, setSavingProfile] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordMsg, setPasswordMsg] = useState<string | null>(null)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [savingPassword, setSavingPassword] = useState(false)

  const [avatarBusy, setAvatarBusy] = useState(false)
  const [avatarError, setAvatarError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    setFirstName(user.firstName ?? '')
    setLastName(user.lastName ?? '')
    setDisplayName(user.displayName ?? '')
    setPhone(user.phone ?? '')
    setLocale(user.locale ?? 'en')
    setTheme(user.theme ?? 'system')
  }, [user])

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault()
    setSavingProfile(true)
    setProfileMsg(null)
    setProfileError(null)
    try {
      const { data } = await api.patch<ApiResponse<UserMe>>('/api/v1/auth/me', {
        firstName,
        lastName,
        displayName,
        phone: phone || null,
        locale,
        theme,
      })
      await refreshMe()
      void i18n.changeLanguage(data.data.locale)
      localStorage.setItem('educore_locale', data.data.locale)
      if (data.data.theme === 'dark' || data.data.theme === 'light') {
        localStorage.setItem('educore_theme', data.data.theme)
        document.documentElement.classList.toggle('dark', data.data.theme === 'dark')
      }
      setProfileMsg(t('profileSaved'))
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? t('profileSaveFailed')
      setProfileError(message)
    } finally {
      setSavingProfile(false)
    }
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault()
    setPasswordMsg(null)
    setPasswordError(null)
    if (newPassword !== confirmPassword) {
      setPasswordError(t('passwordMismatch'))
      return
    }
    if (newPassword.length < 10) {
      setPasswordError(t('passwordTooShort'))
      return
    }
    setSavingPassword(true)
    try {
      await api.post('/api/v1/auth/change-password', { currentPassword, newPassword })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordMsg(t('passwordChanged'))
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? t('passwordChangeFailed')
      setPasswordError(message)
    } finally {
      setSavingPassword(false)
    }
  }

  async function onAvatarSelected(file: File | undefined) {
    if (!file) return
    setAvatarBusy(true)
    setAvatarError(null)
    try {
      const form = new FormData()
      form.append('file', file)
      await api.post('/api/v1/auth/me/avatar', form)
      await refreshMe()
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? t('avatarUploadFailed')
      setAvatarError(message)
    } finally {
      setAvatarBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  async function removeAvatar() {
    setAvatarBusy(true)
    setAvatarError(null)
    try {
      await api.delete('/api/v1/auth/me/avatar')
      await refreshMe()
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? t('avatarRemoveFailed')
      setAvatarError(message)
    } finally {
      setAvatarBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t('settings')}
        title={t('accountSettings')}
        description={t('accountSettingsHint')}
      />

      <div className="grid gap-4 sm:gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Panel title={t('profilePhoto')} description={t('profilePhotoHint')}>
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <UserAvatar user={user} size="xl" />
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={avatarBusy}
                  onClick={() => fileRef.current?.click()}
                >
                  <Camera size={16} />
                  {avatarBusy ? t('uploading') : t('changePhoto')}
                </Button>
                {user?.hasAvatar ? (
                  <Button type="button" variant="ghost" disabled={avatarBusy} onClick={() => void removeAvatar()}>
                    <Trash2 size={16} />
                    {t('removePhoto')}
                  </Button>
                ) : null}
              </div>
              <p className="text-xs text-[var(--text-muted)]">{t('avatarFileHint')}</p>
              {avatarError ? <p className="text-sm text-[var(--danger-text)]">{avatarError}</p> : null}
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) => void onAvatarSelected(e.target.files?.[0])}
              />
            </div>
          </div>
        </Panel>

        <Panel title={t('accountIdentity')} description={t('accountIdentityHint')}>
          <dl className="grid gap-3 text-sm">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">{t('email')}</dt>
              <dd className="mt-1 font-semibold">{user?.email}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">{t('role')}</dt>
              <dd className="mt-1 font-semibold">{user?.roles?.join(', ')}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">{t('status')}</dt>
              <dd className="mt-1 font-semibold">{user?.status}</dd>
            </div>
          </dl>
        </Panel>
      </div>

      <Panel title={t('personalInfo')} description={t('personalInfoHint')}>
        <form className="grid gap-4 md:grid-cols-2" onSubmit={(e) => void saveProfile(e)}>
          <Input label={t('firstName')} value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
          <Input label={t('lastName')} value={lastName} onChange={(e) => setLastName(e.target.value)} required />
          <Input
            label={t('displayName')}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            hint={t('displayNameHint')}
          />
          <Input label={t('phone')} value={phone} onChange={(e) => setPhone(e.target.value)} />
          <label className="block space-y-1.5">
            <span className="text-[13px] font-semibold tracking-[-0.01em] text-[var(--text)]">{t('language')}</span>
            <select
              className="h-11 w-full rounded-[14px] border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 text-sm shadow-[var(--shadow-sm)] outline-none focus:border-brand-500 focus:ring-4 focus:ring-[var(--ring)]"
              value={locale}
              onChange={(e) => setLocale(e.target.value)}
            >
              <option value="en">English</option>
              <option value="km">ខ្មែរ</option>
            </select>
          </label>
          <label className="block space-y-1.5">
            <span className="text-[13px] font-semibold tracking-[-0.01em] text-[var(--text)]">{t('theme')}</span>
            <select
              className="h-11 w-full rounded-[14px] border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 text-sm shadow-[var(--shadow-sm)] outline-none focus:border-brand-500 focus:ring-4 focus:ring-[var(--ring)]"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
            >
              <option value="system">{t('themeSystem')}</option>
              <option value="light">{t('light')}</option>
              <option value="dark">{t('dark')}</option>
            </select>
          </label>
          <div className="md:col-span-2 flex flex-wrap items-center gap-3 pt-1">
            <Button type="submit" disabled={savingProfile}>
              <Save size={16} />
              {savingProfile ? t('saving') : t('saveChanges')}
            </Button>
            {profileMsg ? <span className="text-sm font-medium text-[var(--success-text)]">{profileMsg}</span> : null}
            {profileError ? <span className="text-sm text-[var(--danger-text)]">{profileError}</span> : null}
          </div>
        </form>
      </Panel>

      <Panel title={t('changePassword')} description={t('changePasswordHint')}>
        <form className="grid max-w-xl gap-4" onSubmit={(e) => void savePassword(e)}>
          <Input
            label={t('currentPassword')}
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
          <Input
            label={t('newPassword')}
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            hint={t('passwordRules')}
            required
          />
          <Input
            label={t('confirmPassword')}
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" variant="secondary" disabled={savingPassword}>
              <KeyRound size={16} />
              {savingPassword ? t('saving') : t('updatePassword')}
            </Button>
            {passwordMsg ? <span className="text-sm font-medium text-[var(--success-text)]">{passwordMsg}</span> : null}
            {passwordError ? <span className="text-sm text-[var(--danger-text)]">{passwordError}</span> : null}
          </div>
        </form>
      </Panel>

      <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
        <UserRound size={14} />
        {t('accountSecureHint')}
      </div>
    </div>
  )
}
