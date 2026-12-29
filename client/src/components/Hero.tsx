import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'
import { useAuth } from '../context/auth-context'
import { useInViewReveal } from '../hooks/useInViewReveal'

export function Hero() {
  const { ref, isVisible } = useInViewReveal<HTMLElement>(0.05)
  const { isAuthenticated } = useAuth()

  return (
    <section
      id="top"
      ref={ref}
      aria-labelledby="hero-heading"
      className="savora-texture-cream relative overflow-hidden border-b border-border"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8 lg:py-28">
        <div
          className="savora-reveal mx-auto max-w-4xl text-center"
          data-visible={isVisible}
        >
          <p className="inline-flex items-center gap-2 rounded-pill border border-border bg-surface px-4 py-1.5 text-xs font-semibold tracking-[0.09em] text-primary-text uppercase shadow-sm">
            <Sparkles size={13} aria-hidden="true" className="text-accent-text" />
            Every offer. One place. · India-first personal vault
          </p>

          <h1
            id="hero-heading"
            className="mt-7 text-[clamp(2.75rem,6.4vw,5rem)] leading-[1.04] tracking-[-0.025em] text-text"
          >
            Your next great deal.
            <span className="mt-1 block italic text-headline-accent">
              Saved before checkout.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-[56ch] text-[clamp(1.0625rem,1.4vw,1.2rem)] leading-[1.6] text-text-muted">
            Savora is your private Indian shopping coupon vault—keep Swiggy,
            Blinkit, Myntra, Google Pay, HDFC Bank, and Amazon India codes
            organized with ₹ terms and IST expiry dates in one calm ledger.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to={isAuthenticated ? '/vault' : '/register'}
              className="group inline-flex items-center gap-2.5 rounded-pill bg-primary px-6 py-3.5 text-base font-medium text-primary-foreground shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-hover motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              {isAuthenticated ? 'Open my coupon vault' : 'Start your private vault'}
              <ArrowRight
                size={18}
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
              />
            </Link>
            <a
              href="#featured-coupons"
              className="inline-flex items-center justify-center rounded-pill border border-border-strong bg-surface px-6 py-3.5 text-base font-medium text-text transition-all duration-200 hover:-translate-y-0.5 hover:border-accent hover:text-primary-text motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              Preview sample coupons
            </a>
          </div>
        </div>

        <div
          className="savora-reveal mx-auto mt-14 grid max-w-4xl grid-cols-1 divide-y divide-border rounded-lg border border-border bg-surface/95 shadow-sm sm:grid-cols-3 sm:divide-x sm:divide-y-0"
          data-visible={isVisible}
        >
          <div className="px-6 py-5 text-center sm:text-left">
            <p className="text-xs font-semibold tracking-[0.09em] text-accent-text uppercase">
              01 / Built for India
            </p>
            <p className="mt-1.5 font-display text-xl text-text tabular-nums">
              ₹ INR terms &amp; IST dates
            </p>
          </div>
          <div className="px-6 py-5 text-center sm:text-left">
            <p className="text-xs font-semibold tracking-[0.09em] text-accent-text uppercase">
              02 / 8 categories
            </p>
            <p className="mt-1.5 font-display text-xl text-text tabular-nums">
              Shopping, UPI &amp; Banking
            </p>
          </div>
          <div className="px-6 py-5 text-center sm:text-left">
            <p className="text-xs font-semibold tracking-[0.09em] text-accent-text uppercase">
              03 / Private vault
            </p>
            <p className="mt-1.5 font-display text-xl text-text tabular-nums">
              Copy safely, track usage
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
