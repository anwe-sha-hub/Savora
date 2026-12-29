import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/auth-context'
import { extractApiError } from '../lib/api'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function RegisterPage() {
  const { isAuthenticated, isLoading, register } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/vault" replace />
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setErrorMessage(null)

    const trimmedName = name.trim()
    const trimmedEmail = email.trim().toLowerCase()

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      setErrorMessage('Name must be between 2 and 80 characters.')
      return
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address.')
      return
    }
    if (password.trim().length < 8) {
      setErrorMessage('Password must be at least 8 characters long.')
      return
    }
    if (new TextEncoder().encode(password).length > 72) {
      setErrorMessage('Password cannot exceed 72 UTF-8 bytes.')
      return
    }

    setIsSubmitting(true)
    try {
      await register({
        name: trimmedName,
        email: trimmedEmail,
        password,
      })
      void navigate('/vault', { replace: true })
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
          Create Private Account
        </p>
        <h1 className="mt-2 text-[2.25rem] leading-[1.1] text-text">
          Start your <span className="italic text-headline-accent">Savora</span>{' '}
          vault.
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-text-muted">
          Keep every ₹ offer, expiry date, and store promo code organized under
          your personal login.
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
              htmlFor="register-name"
              className="block text-sm font-medium text-text"
            >
              Full name
            </label>
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              required
              minLength={2}
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ananya Sharma"
              className="mt-1.5 w-full rounded-md border border-border-strong bg-background px-3.5 py-2.5 text-base text-text placeholder:text-text-muted/70 focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="block text-sm font-medium text-text"
            >
              Email address
            </label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ananya@example.in"
              className="mt-1.5 w-full rounded-md border border-border-strong bg-background px-3.5 py-2.5 text-base text-text placeholder:text-text-muted/70 focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="block text-sm font-medium text-text"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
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
            <p className="mt-1 text-xs text-text-muted">
              Minimum 8 characters. Hashed securely before storage.
            </p>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-pill bg-primary px-6 py-3 text-base font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover disabled:opacity-60"
          >
            {isSubmitting ? 'Creating vault...' : 'Create account'}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </form>

        <p className="mt-6 border-t border-border pt-5 text-center text-sm text-text-muted">
          Already have a vault?{' '}
          <Link
            to="/login"
            className="font-semibold text-primary-text underline-offset-4 hover:underline"
          >
            Sign in instead
          </Link>
        </p>
      </div>
    </section>
  )
}
