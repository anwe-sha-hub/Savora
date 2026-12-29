import { Link } from 'react-router-dom'
import { useAuth } from '../context/auth-context'
import { NAV_LINKS } from '../data/landing'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  const { isAuthenticated } = useAuth()

  return (
    <footer className="border-t border-border bg-surface py-12 text-text">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div>
          <Link
            to="/"
            className="font-display text-2xl tracking-[-0.02em] text-text no-underline"
          >
            Savora
          </Link>
          <p className="mt-1.5 text-sm text-text-muted">
            Every offer. One place.
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-6">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className="rounded-sm text-sm font-medium text-text-muted transition-colors duration-200 hover:text-primary-text motion-reduce:transition-none"
            >
              {link.label}
            </Link>
          ))}
          <Link
            to={isAuthenticated ? '/vault' : '/login'}
            className="rounded-sm text-sm font-medium text-text-muted transition-colors duration-200 hover:text-primary-text motion-reduce:transition-none"
          >
            {isAuthenticated ? 'My Vault' : 'Sign in'}
          </Link>
        </nav>

        <p className="text-sm text-text-muted tabular-nums">
          &copy; {CURRENT_YEAR} Savora. Personal Indian coupon vault.
        </p>
      </div>
    </footer>
  )
}
