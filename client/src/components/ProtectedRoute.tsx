import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/auth-context'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <section
        aria-live="polite"
        className="savora-texture-cream flex min-h-[70dvh] items-center justify-center px-4 py-16"
      >
        <div className="w-full max-w-md rounded-lg border border-border bg-surface p-8 text-center shadow-sm">
          <p className="text-xs font-semibold tracking-[0.09em] text-accent-text uppercase">
            Opening Private Vault
          </p>
          <p className="mt-2 font-display text-2xl text-text">
            Verifying your Savora session...
          </p>
          <p className="mt-2 text-sm text-text-muted">
            Fetching your encrypted credentials securely.
          </p>
        </div>
      </section>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <>{children}</>
}
