import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthCardLogo } from '@/components/auth/AuthCardLogo'
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton'
import { BrandProjectName } from '@/components/brand/BrandProjectName'
import { useAuth } from '@/context/AuthContext'
import { BRAND_DOMAIN, BRAND_NAME } from '@/lib/brand'

export function SignInPage() {
  const { user, loading, signIn, signInWithGoogle } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as { from?: string } | undefined
  const rawFrom = state?.from
  const from =
    rawFrom &&
    rawFrom.startsWith('/') &&
    rawFrom !== '/signin' &&
    rawFrom !== '/signup'
      ? rawFrom
      : '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [googlePending, setGooglePending] = useState(false)

  useEffect(() => {
    if (!loading && user) {
      navigate(from, { replace: true })
    }
  }, [user, loading, navigate, from])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setPending(true)
    const result = await signIn(email, password)
    setPending(false)
    if (result.ok) {
      navigate(from, { replace: true })
    } else {
      setError(result.error ?? 'Something went wrong.')
    }
  }

  const handleGoogleSignIn = async () => {
    setError(null)
    setGooglePending(true)
    const result = await signInWithGoogle()
    setGooglePending(false)
    if (result.ok) {
      navigate(from, { replace: true })
    } else {
      setError(result.error ?? 'Something went wrong.')
    }
  }

  const busy = pending || googlePending

  return (
    <div className="glass-panel w-full max-w-md p-8 sm:p-10">
      <AuthCardLogo />
      <BrandProjectName className="mt-4" />
      <p className="glass-chip mt-5 inline-flex text-xs font-semibold uppercase tracking-[0.28em] text-[#722F61]">
        Welcome back
      </p>
      <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-void sm:text-3xl">
        Sign in to {BRAND_DOMAIN}
      </h1>
      <form className="mt-8 space-y-4" onSubmit={handleSubmit} noValidate>
        <div>
          <label htmlFor="signin-email" className="block text-sm font-semibold text-void">
            Email
          </label>
          <input
            id="signin-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(ev) => setEmail(ev.target.value)}
            className="glass-input mt-1.5 w-full px-3 py-2.5 text-sm text-void outline-none placeholder:text-void/40"
            placeholder="you@company.com"
            required
            disabled={busy}
          />
        </div>
        <div>
          <label htmlFor="signin-password" className="block text-sm font-semibold text-void">
            Password
          </label>
          <input
            id="signin-password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(ev) => setPassword(ev.target.value)}
            className="glass-input mt-1.5 w-full px-3 py-2.5 text-sm text-void outline-none placeholder:text-void/40"
            placeholder="••••••••"
            required
            disabled={busy}
          />
        </div>

        {error ? (
          <p className="rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-sm text-red-900">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          className="btn-primary w-full justify-center py-3 text-sm disabled:pointer-events-none disabled:opacity-60"
          disabled={busy}
        >
          {pending ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <div className="mt-6 space-y-4">
        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-violet/25" aria-hidden />
          <span className="text-xs font-medium uppercase tracking-wider text-void/50">or</span>
          <span className="h-px flex-1 bg-violet/25" aria-hidden />
        </div>

        <GoogleSignInButton
          onClick={handleGoogleSignIn}
          disabled={busy}
          label={googlePending ? 'Signing in with Google…' : 'Continue with Google'}
        />
      </div>

      <p className="mt-8 text-center text-sm text-pizazz/80">
        New to {BRAND_NAME}?{' '}
        <Link to="/signup" className="font-semibold text-void no-underline hover:text-abyss">
          Create an account
        </Link>
      </p>
    </div>
  )
}
