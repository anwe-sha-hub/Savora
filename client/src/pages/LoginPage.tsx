import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/auth-context'
import { extractApiError } from '../lib/api'

export function LoginPage() {
  const { isAuthenticated, isLoading, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const redirectTo =
    (location.state as { from?: string } | null)?.from || '/vault'

  if (!isLoading && isAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setErrorMessage(null)

    const trimmedEmail = email.trim().toLowerCase()
    if (!trimmedEmail || !password.trim()) {
      setErrorMessage('Please enter both your email address and password.')
      return
    }

    setIsSubmitting(true)
    try {
      await login({ email: trimmedEmail, password })
      void navigate(redirectTo, { replace: true })
    } catch (error) {
      setErrorMessage(extractApiError(error).message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="savora-texture-cream flex min-h-[calc(100dvh-73px)] items-center justify-center px-4 py-14 sm:px-6">
      <div className="w-full max-w-md rounded-xl border border-border bg-surface p-7 shadow-md sm:p-9">
        <p className="text-xs font-semibold tracking-[0.09em] text-accent-text uppercase">
          Welcome Back
        </p>
        <h1 className="mt-2 text-[2.25rem] leading-[1.1] text-text">
          Open your <span className="italic text-headline-accent">Savora</span>{' '}
          vault.
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-text-muted">
          Sign in to access your saved Swiggy, Blinkit, Flipkart, Myntra, and
          personal shopping coupons.
        </p>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
          {errorMessage && (
            <div
              role="alert"
              className="rounded-md border border-accent bg-coral-tint px-4 py-3 text-sm font-medium text-accent-text"
            >
              {errorMessage}
            </div>
          )}

          <div>
            <label
              htmlFor="login-email"
              className="block text-sm font-medium text-text"
            >
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="aarav@example.in"
              className="mt-1.5 w-full rounded-md border border-border-strong bg-background px-3.5 py-2.5 text-base text-text placeholder:text-text-muted/70 focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-text"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-md border border-border-strong bg-background py-2.5 pr-11 pl-3.5 text-base text-text placeholder:text-text-muted/70 focus:border-accent focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-1.5 my-auto inline-flex h-8 w-8 items-center justify-center rounded-sm text-text-muted hover:text-text"
              >
                {showPassword ? (
                  <EyeOff size={17} aria-hidden="true" />
                ) : (
                  <Eye size={17} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-pill bg-primary px-6 py-3 text-base font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover disabled:opacity-60"
          >
            {isSubmitting ? 'Signing in...' : 'Sign in to vault'}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </form>

        <p className="mt-6 border-t border-border pt-5 text-center text-sm text-text-muted">
          New to Savora?{' '}
          <Link
            to="/register"
            className="font-semibold text-primary-text underline-offset-4 hover:underline"
          >
            Create a private vault
          </Link>
        </p>
      </div>
    </section>
  )
}
