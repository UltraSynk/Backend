export const PASSWORD_MIN_LENGTH = 8

export type PasswordRule = {
  id: string
  label: string
  test: (password: string) => boolean
}

export const PASSWORD_RULES: PasswordRule[] = [
  {
    id: 'length',
    label: `At least ${PASSWORD_MIN_LENGTH} characters`,
    test: (p) => p.length >= PASSWORD_MIN_LENGTH,
  },
  {
    id: 'upper',
    label: 'At least one uppercase letter',
    test: (p) => /[A-Z]/.test(p),
  },
  {
    id: 'lower',
    label: 'At least one lowercase letter',
    test: (p) => /[a-z]/.test(p),
  },
  {
    id: 'number',
    label: 'At least one number',
    test: (p) => /[0-9]/.test(p),
  },
  {
    id: 'special',
    label: 'At least one special character',
    test: (p) => /[^A-Za-z0-9]/.test(p),
  },
]

export type PasswordRuleStatus = PasswordRule & { met: boolean }

export function getPasswordRuleStatus(password: string): PasswordRuleStatus[] {
  return PASSWORD_RULES.map((rule) => ({ ...rule, met: rule.test(password) }))
}

export function isPasswordValid(password: string): boolean {
  return PASSWORD_RULES.every((rule) => rule.test(password))
}

export function passwordValidationMessage(password: string): string | null {
  const failed = getPasswordRuleStatus(password).find((r) => !r.met)
  if (!failed) return null
  return `Password must meet all requirements (${failed.label.charAt(0).toLowerCase()}${failed.label.slice(1)}).`
}
