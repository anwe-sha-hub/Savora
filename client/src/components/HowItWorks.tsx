import { BookmarkPlus, CheckCircle2, Layers } from 'lucide-react'
import { HOW_IT_WORKS_STEPS, type WorkflowStep } from '../data/landing'
import { useInViewReveal } from '../hooks/useInViewReveal'

function StepIcon({ stepKey }: { stepKey: WorkflowStep['key'] }) {
  switch (stepKey) {
    case 'save':
      return <BookmarkPlus size={20} aria-hidden="true" />
    case 'organize':
      return <Layers size={20} aria-hidden="true" />
    case 'redeem':
      return <CheckCircle2 size={20} aria-hidden="true" />
  }
}

export function HowItWorks() {
  const { ref, isVisible } = useInViewReveal<HTMLElement>()

  return (
    <section
      id="how-it-works"
      ref={ref}
      aria-labelledby="how-it-works-heading"
      className="border-b border-border bg-background py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div
          className="savora-reveal flex flex-col justify-between gap-6 md:flex-row md:items-end"
          data-visible={isVisible}
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.09em] text-accent-text uppercase">
              How Savora Works
            </p>
            <h2 id="how-it-works-heading" className="mt-3">
              Three quiet habits,{' '}
              <span className="italic text-headline-accent">
                every checkout lighter.
              </span>
            </h2>
          </div>
          <p className="max-w-[44ch] text-base text-text-muted">
            Built around the way real savings actually happen—without noisy deal
            streams or expired pop-ups.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {HOW_IT_WORKS_STEPS.map((step, index) => (
            <article
              key={step.number}
              style={{ transitionDelay: `${index * 80}ms` }}
              data-visible={isVisible}
              className="savora-reveal group flex flex-col justify-between rounded-lg border border-border bg-surface p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-border-strong hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <div>
                <div className="flex items-center justify-between border-b border-border pb-5">
                  <span className="inline-flex items-center gap-2 rounded-pill bg-surface-muted px-3 py-1 text-xs font-semibold tracking-[0.09em] text-primary-text uppercase tabular-nums">
                    Step {step.number}
                  </span>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surface-elevated text-primary-text transition-colors duration-200 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-foreground motion-reduce:transition-none">
                    <StepIcon stepKey={step.key} />
                  </span>
                </div>

                <p className="mt-6 text-xs font-semibold tracking-[0.09em] text-accent-text uppercase">
                  {step.eyebrow}
                </p>
                <h3 className="mt-2">{step.title}</h3>
                <p className="mt-3 text-base text-text-muted">
                  {step.description}
                </p>
              </div>

              <p className="mt-7 border-t border-dashed border-border pt-4 text-sm font-medium text-text">
                {step.detail}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
