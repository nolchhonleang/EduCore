export type UserMe = {
  id: string
  email: string
  username: string
  firstName: string
  lastName: string
  displayName: string
  phone?: string | null
  hasAvatar: boolean
  avatarUpdatedAt?: string | null
  locale: string
  theme: string
  status: string
  roles: string[]
  permissions: string[]
}

export type LoginResponse = {
  accessToken: string
  refreshToken: string
  tokenType: string
  expiresIn: number
  user: UserMe
}
