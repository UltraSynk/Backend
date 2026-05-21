import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthCardLogo } from '@/components/auth/AuthCardLogo'
import { PasswordRequirements } from '@/components/auth/PasswordRequirements'
import { BrandProjectName } from '@/components/brand/BrandProjectName'
import { useAuth } from '@/context/AuthContext'
import { BRAND_DOMAIN } from '@/lib/brand'
import { isPasswordValid } from '@/lib/password-validation'

export function SignUpPage() {
  const { user, loading, signUp } = useAuth()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordFocused, setPasswordFocused] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const passwordValid = useMemo(() => isPasswordValid(password), [password])
  const showPasswordRules = passwordFocused || password.length > 0

  useEffect(() => {
    if (!loading && user) {
      navigate('/dashboard', { replace: true })
    }
  }, [user, loading, navigate])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!passwordValid) {
      setError('Please meet all password requirements before continuing.')
      return
    }

    setPending(true)
    const result = await signUp(email, password, fullName)
    setPending(false)
    if (result.ok) {
      navigate('/dashboard', { replace: true })
    } else {
      setError(result.error ?? 'Something went wrong.')
    }
  }

  return (
    <div className="glass-panel w-full max-w-md p-8 sm:p-10">
      <AuthCardLogo />
      <BrandProjectName className="mt-4" />
      <p className="glass-chip mt-5 inline-flex text-xs font-semibold uppercase tracking-[0.28em] text-[#722F61]">
        Get started
      </p>
      <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-void sm:text-3xl">
        Create your {BRAND_DOMAIN} account
      </h1>
      <form className="mt-8 space-y-4" onSubmit={handleSubmit} noValidate>
        <div>
          <label htmlFor="signup-full-name" className="block text-sm font-semibold text-void">
            Full name
          </label>
          <input
            id="signup-full-name"
            name="name"
            type="text"
            autoComplete="name"
            value={fullName}
            onChange={(ev) => setFullName(ev.target.value)}
            className="glass-input mt-1.5 w-full px-3 py-2.5 text-sm text-void outline-none placeholder:text-void/40"
            placeholder="Full name"
            required
            minLength={2}
          />
        </div>
        <div>
          <label htmlFor="signup-email" className="block text-sm font-semibold text-void">
            Work email
          </label>
          <input
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(ev) => setEmail(ev.target.value)}
            className="glass-input mt-1.5 w-full px-3 py-2.5 text-sm text-void outline-none placeholder:text-void/40"
            placeholder="you@company.com"
            required
          />
        </div>
        <div>
          <label htmlFor="signup-password" className="block text-sm font-semibold text-void">
            Password
          </label>
          <input
            id="signup-password"
            name="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(ev) => setPassword(ev.target.value)}
            onFocus={() => setPasswordFocused(true)}
            onBlur={() => setPasswordFocused(false)}
            className="glass-input mt-1.5 w-full px-3 py-2.5 text-sm text-void outline-none placeholder:text-void/40"
            placeholder="Create a strong password"
            required
            aria-describedby="signup-password-requirements"
          />
          <div id="signup-password-requirements">
            <PasswordRequirements password={password} visible={showPasswordRules} />
          </div>
        </div>

        {error ? (
          <p className="rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-sm text-red-900">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          className="btn-primary w-full justify-center py-3 text-sm disabled:pointer-events-none disabled:opacity-60"
          disabled={pending || !passwordValid}
        >
          {pending ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-pizazz/80">
        Already registered?{' '}
        <Link to="/signin" className="font-semibold text-void no-underline hover:text-abyss">
          Sign in
        </Link>
      </p>
    </div>
  )
}
