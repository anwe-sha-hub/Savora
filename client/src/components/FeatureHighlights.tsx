import { FEATURE_HIGHLIGHTS } from '../data/landing'
import { useInViewReveal } from '../hooks/useInViewReveal'

export function FeatureHighlights() {
  const { ref, isVisible } = useInViewReveal<HTMLElement>()

  return (
    <section
      id="highlights"
      ref={ref}
      aria-labelledby="highlights-heading"
      className="savora-texture-cream border-b border-border py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div
          className="savora-reveal mx-auto max-w-2xl text-center"
          data-visible={isVisible}
        >
          <p className="text-xs font-semibold tracking-[0.09em] text-accent-text uppercase">
            Feature Highlights
          </p>
          <h2 id="highlights-heading" className="mt-3">
            Designed like a ledger,{' '}
            <span className="italic text-headline-accent">not an ad board.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-[54ch] text-base text-text-muted">
            High-contrast typography, exact tabular numbers, and honest offer
            metadata keep every saved deal immediately readable.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {FEATURE_HIGHLIGHTS.map((item, index) => {
            const isFeatured = Boolean(item.featured)

            return (
              <article
                key={item.id}
                style={{ transitionDelay: `${index * 70}ms` }}
                data-visible={isVisible}
                className={[
                  'savora-reveal flex flex-col justify-between rounded-lg border p-7 transition-all duration-300 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-8',
                  isFeatured
                    ? 'border-[var(--featured-border)] bg-[var(--featured-bg)] text-[var(--featured-text)] shadow-md'
                    : 'border-border bg-surface text-text shadow-sm hover:border-border-strong hover:shadow-md',
                ].join(' ')}
              >
                <div>
                  <span
                    className={[
                      'inline-block rounded-pill px-3 py-1 text-xs font-semibold tracking-[0.09em] uppercase',
                      isFeatured
                        ? 'bg-accent text-accent-foreground'
                        : 'bg-surface-muted text-primary-text',
                    ].join(' ')}
                  >
                    {item.eyebrow}
                  </span>

                  <h3
                    className={[
                      'mt-5',
                      isFeatured ? 'text-[var(--featured-text)]' : 'text-text',
                    ].join(' ')}
                  >
                    {item.title}
                  </h3>

                  <p
                    className={[
                      'mt-3 text-base',
                      isFeatured
                        ? 'text-[var(--featured-muted)]'
                        : 'text-text-muted',
                    ].join(' ')}
                  >
                    {item.description}
                  </p>
                </div>

                <div
                  className={[
                    'mt-8 flex items-baseline justify-between gap-4 border-t pt-5',
                    isFeatured
                      ? 'border-[var(--featured-divider)]'
                      : 'border-border',
                  ].join(' ')}
                >
                  <span
                    className={[
                      'font-display text-2xl tabular-nums',
                      isFeatured
                        ? 'text-[var(--featured-metric)]'
                        : 'text-primary-text',
                    ].join(' ')}
                  >
                    {item.metricValue}
                  </span>
                  <span
                    className={[
                      'text-right text-sm font-medium',
                      isFeatured
                        ? 'text-[var(--featured-muted)]'
                        : 'text-text-muted',
                    ].join(' ')}
                  >
                    {item.metricLabel}
                  </span>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
