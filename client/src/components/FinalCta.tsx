import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useAuth } from '../context/auth-context'
import { useInViewReveal } from '../hooks/useInViewReveal'

export function FinalCta() {
  const { ref, isVisible } = useInViewReveal<HTMLElement>()
  const { isAuthenticated } = useAuth()

  return (
    <section
      id="cta"
      ref={ref}
      aria-labelledby="final-cta-heading"
      className="bg-background py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div
          data-visible={isVisible}
          className="savora-reveal savora-texture-forest relative overflow-hidden rounded-xl border border-[var(--cta-border)] bg-[var(--cta-bg)] px-6 py-14 text-center text-[var(--cta-text)] shadow-lg sm:px-12 sm:py-16"
        >
          <p className="text-xs font-semibold tracking-[0.09em] text-accent uppercase">
            Ready When You Shop
          </p>
          <h2
            id="final-cta-heading"
            className="mx-auto mt-3 max-w-2xl text-[var(--cta-text)]"
          >
            Stop hunting through screenshots.{' '}
            <span className="italic text-accent">Keep every ₹ offer close.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-[54ch] text-base text-[var(--cta-muted)]">
            Create your personal Savora account to store Swiggy, Zomato,
            Flipkart, Amazon India, and Myntra coupons privately—with full edit,
            copy, and used tracking.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to={isAuthenticated ? '/vault' : '/register'}
              className="group inline-flex items-center gap-2.5 rounded-pill bg-accent px-6 py-3.5 text-base font-medium text-accent-foreground shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-hover focus-visible:outline-[var(--cta-text)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              {isAuthenticated ? 'Go to my coupon vault' : 'Create your Savora vault'}
              <ArrowRight
                size={18}
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
              />
            </Link>

            <Link
              to={isAuthenticated ? '/vault' : '/login'}
              className="inline-flex items-center justify-center rounded-pill border border-[var(--showcase-control-border)] bg-[var(--showcase-control-bg)] px-6 py-3.5 text-base font-medium text-[var(--cta-text)] transition-colors duration-200 hover:border-accent focus-visible:outline-[var(--cta-text)] motion-reduce:transition-none"
            >
              {isAuthenticated ? 'Add a new coupon' : 'Sign in to existing vault'}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
