import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LogOut, Menu, Vault, X } from 'lucide-react'
import { useAuth } from '../context/auth-context'
import { NAV_LINKS } from '../data/landing'

function SavoraLogoMark() {
  return (
    <svg
      width="30"
      height="22"
      viewBox="0 0 30 22"
      fill="none"
      aria-hidden="true"
      className="shrink-0 transition-transform duration-300 group-hover:-rotate-6 motion-reduce:transition-none motion-reduce:group-hover:transform-none"
    >
      <path
        d="M3 2C1.895 2 1 2.895 1 4V7.5C2.657 7.5 4 8.843 4 10.5C4 12.157 2.657 13.5 1 13.5V17C1 18.105 1.895 19 3 19H27C28.105 19 29 18.105 29 17V13.5C27.343 13.5 26 12.157 26 10.5C26 8.843 27.343 7.5 29 7.5V4C29 2.895 28.105 2 27 2H3Z"
        fill="var(--brand-primary)"
      />
      <path
        d="M19.5 4.5V16.5"
        stroke="var(--brand-on-primary)"
        strokeWidth="1.25"
        strokeDasharray="2 2"
        strokeLinecap="round"
        opacity="0.7"
      />
      <circle cx="10.5" cy="10.5" r="3" fill="var(--brand-accent)" />
    </svg>
  )
}

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, isAuthenticated, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if (!menuOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  const handleNavAnchorClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    setMenuOpen(false)
    const hashIndex = href.indexOf('#')
    if (hashIndex === -1) return
    const hash = href.slice(hashIndex)
    if (location.pathname === '/') {
      event.preventDefault()
      const el = document.querySelector(hash)
      if (el) {
        const prefersReduced = window.matchMedia(
          '(prefers-reduced-motion: reduce)',
        ).matches
        el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' })
        window.history.replaceState(null, '', hash)
      }
    }
  }

  const handleLogout = () => {
    setMenuOpen(false)
    logout()
    if (location.pathname.startsWith('/vault')) {
      void navigate('/')
    }
  }

  const firstName = user?.name?.trim().split(/\s+/)[0] || 'Account'

  return (
    <header className="sticky top-0 z-40 border-b border-border/90 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 md:pr-20 lg:px-8 lg:pr-20 xl:pr-8">
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="group inline-flex items-center gap-2.5 rounded-sm py-1 text-text no-underline"
        >
          <SavoraLogoMark />
          <span className="font-display text-[1.65rem] leading-none tracking-[-0.02em] text-text">
            Savora
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              onClick={(e) => handleNavAnchorClick(e, link.href)}
              className="rounded-sm py-1 text-[0.9375rem] font-medium text-text-muted transition-colors duration-200 hover:text-primary-text motion-reduce:transition-none"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <Link
                to="/vault"
                className={[
                  'inline-flex items-center gap-2 rounded-pill px-4 py-2 text-[0.9375rem] font-medium transition-all duration-200 motion-reduce:transition-none',
                  location.pathname === '/vault'
                    ? 'bg-accent text-accent-foreground shadow-sm'
                    : 'bg-primary text-primary-foreground shadow-sm hover:bg-primary-hover',
                ].join(' ')}
              >
                <Vault size={15} aria-hidden="true" />
                My Vault ({firstName})
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-pill border border-border-strong bg-surface px-4 py-2 text-[0.9375rem] font-medium text-text transition-colors duration-200 hover:border-accent hover:text-primary-text motion-reduce:transition-none"
              >
                <LogOut size={15} aria-hidden="true" />
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-pill border border-border-strong bg-surface px-4 py-2 text-[0.9375rem] font-medium text-text transition-colors duration-200 hover:border-accent hover:text-primary-text motion-reduce:transition-none"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center rounded-pill bg-primary px-5 py-2 text-[0.9375rem] font-medium text-primary-foreground shadow-sm transition-all duration-200 hover:bg-primary-hover motion-reduce:transition-none"
              >
                Open Vault
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border-strong bg-surface text-text transition-colors duration-200 hover:border-accent hover:text-primary-text md:hidden"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? (
            <X size={20} aria-hidden="true" />
          ) : (
            <Menu size={20} aria-hidden="true" />
          )}
        </button>
      </div>

      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile"
          className="border-t border-border bg-surface px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                onClick={(e) => handleNavAnchorClick(e, link.href)}
                className="rounded-md px-3 py-2.5 text-base font-medium text-text transition-colors hover:bg-surface-muted hover:text-primary-text"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/vault"
                    onClick={() => setMenuOpen(false)}
                    className="inline-flex items-center justify-center gap-2 rounded-pill bg-primary px-5 py-2.5 text-[0.9375rem] font-medium text-primary-foreground"
                  >
                    <Vault size={16} aria-hidden="true" />
                    My Vault ({firstName})
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center justify-center gap-2 rounded-pill border border-border-strong bg-surface-elevated px-4 py-2.5 text-[0.9375rem] font-medium text-text"
                  >
                    <LogOut size={16} aria-hidden="true" />
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="inline-flex items-center justify-center rounded-pill border border-border-strong bg-surface-elevated px-4 py-2.5 text-[0.9375rem] font-medium text-text"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="inline-flex items-center justify-center rounded-pill bg-primary px-5 py-2.5 text-[0.9375rem] font-medium text-primary-foreground"
                  >
                    Open Vault
                  </Link>
                </>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  )
}
