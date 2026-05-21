/** Shared key for readable display name (sign-up + profile settings modal demo). */
export const PROFILE_DISPLAY_NAME_KEY = 'ultrasynk-display-name'

export function readStoredDisplayName(): string {
  try {
    const v = localStorage.getItem(PROFILE_DISPLAY_NAME_KEY)
    return typeof v === 'string' ? v.trim() : ''
  } catch {
    return ''
  }
}

export function writeStoredDisplayName(name: string): void {
  try {
    const t = name.trim()
    if (t) localStorage.setItem(PROFILE_DISPLAY_NAME_KEY, t)
    else localStorage.removeItem(PROFILE_DISPLAY_NAME_KEY)
  } catch {
    /* ignore quota */
  }
}

export function resolveDisplayName(user: { fullName?: string; email: string } | null): string {
  if (!user) return ''
  if (user.fullName?.trim()) return user.fullName.trim()
  const stored = readStoredDisplayName()
  if (stored) return stored
  return user.email
}

export function personInitials(fullName: string | undefined, email: string | undefined): string {
  const name = fullName?.trim()
  if (name) {
    const parts = name.split(/\s+/).filter(Boolean)
    if (parts.length >= 2) {
      const a = parts[0]![0]
      const b = parts[parts.length - 1]![0]
      if (a && b) return (a + b).toUpperCase()
    }
    if (name.length >= 2) return name.slice(0, 2).toUpperCase()
    const one = name[0]
    if (one) return one.toUpperCase()
  }
  if (!email?.trim()) return '?'
  const local = email.trim().split('@')[0] ?? ''
  const segments = local.split(/[._+-]+/).filter(Boolean)
  if (segments.length >= 2) {
    const a = segments[0]![0]
    const b = segments[segments.length - 1]![0]
    if (a && b) return (a + b).toUpperCase()
  }
  if (local.length >= 2) return local.slice(0, 2).toUpperCase()
  const one = local[0]
  return one ? one.toUpperCase() : '?'
}
