import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, Clock, Copy } from 'lucide-react'
import { SAMPLE_COUPONS, type SampleCoupon } from '../data/coupons'
import { useInViewReveal } from '../hooks/useInViewReveal'
import { copyTextToClipboard } from '../utils/formatters'

function getCircularOffset(index: number, activeIndex: number, length: number): number {
  let diff = index - activeIndex
  const half = Math.floor(length / 2)
  if (diff > half) diff -= length
  if (diff < -half) diff += length
  return diff
}

function getCardPaletteClasses(tone: SampleCoupon['tone']) {
  switch (tone) {
    case 'forest':
      return {
        card: 'border-[var(--ticket-forest-border)] bg-[var(--ticket-forest-bg)] text-[var(--ticket-forest-text)]',
        badge:
          'bg-[var(--ticket-forest-badge-bg)] text-[var(--ticket-forest-badge-text)]',
        divider: 'border-[var(--ticket-forest-border)]',
        muted: 'text-[var(--ticket-forest-muted)]',
        discount: 'text-[var(--ticket-forest-discount)]',
        title: 'text-[var(--ticket-forest-text)]',
        codeBox:
          'border-[var(--ticket-forest-code-border)] bg-[var(--ticket-forest-code-bg)] text-[var(--ticket-forest-text)] hover:border-accent',
        copyBadge:
          'bg-[var(--ticket-forest-badge-bg)] text-[var(--ticket-forest-badge-text)]',
      }
    case 'coral':
      return {
        card: 'border-[var(--ticket-coral-border)] bg-[var(--ticket-coral-bg)] text-[var(--ticket-coral-text)]',
        badge:
          'bg-[var(--ticket-coral-badge-bg)] text-[var(--ticket-coral-badge-text)]',
        divider: 'border-[var(--ticket-coral-border)]',
        muted: 'text-[var(--ticket-coral-muted)]',
        discount: 'text-[var(--ticket-coral-discount)]',
        title: 'text-[var(--ticket-coral-text)]',
        codeBox:
          'border-[var(--ticket-coral-code-border)] bg-[var(--ticket-coral-code-bg)] text-[var(--ticket-coral-text)] hover:border-accent',
        copyBadge:
          'bg-[var(--ticket-coral-badge-bg)] text-[var(--ticket-coral-badge-text)]',
      }
    case 'cream':
    default:
      return {
        card: 'border-[var(--ticket-cream-border)] bg-[var(--ticket-cream-bg)] text-[var(--ticket-cream-text)]',
        badge:
          'bg-[var(--ticket-cream-badge-bg)] text-[var(--ticket-cream-badge-text)]',
        divider: 'border-[var(--ticket-cream-border)]',
        muted: 'text-[var(--ticket-cream-muted)]',
        discount: 'text-[var(--ticket-cream-discount)]',
        title: 'text-[var(--ticket-cream-text)]',
        codeBox:
          'border-[var(--ticket-cream-code-border)] bg-[var(--ticket-cream-code-bg)] text-[var(--ticket-cream-text)] hover:border-accent',
        copyBadge: 'bg-primary text-primary-foreground',
      }
  }
}

export function FeaturedCouponsCarousel() {
  const { ref: sectionRef, isVisible } = useInViewReveal<HTMLElement>()
  const [activeIndex, setActiveIndex] = useState(0)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [dragOffsetX, setDragOffsetX] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  const stageRef = useRef<HTMLDivElement | null>(null)
  const dragStateRef = useRef<{
    pointerId: number | null
    startX: number
    startY: number
    hasMoved: boolean
    captured: boolean
  }>({
    pointerId: null,
    startX: 0,
    startY: 0,
    hasMoved: false,
    captured: false,
  })
  const copyTimerRef = useRef<number | null>(null)

  const total = SAMPLE_COUPONS.length

  useEffect(() => {
    if (typeof window === 'undefined') return
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setPrefersReducedMotion(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total)
  }, [total])

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total)
  }, [total])

  const handleCopyCode = async (coupon: SampleCoupon) => {
    await copyTextToClipboard(coupon.code)
    setCopiedId(coupon.id)
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current)
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedId(null)
    }, 2000)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goPrev()
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      goNext()
    } else if (event.key === 'Home') {
      event.preventDefault()
      setActiveIndex(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      setActiveIndex(total - 1)
    }
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return
    const target = event.target as HTMLElement | null
    if (target?.closest('button, a')) return

    dragStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      hasMoved: false,
      captured: false,
    }
    setIsDragging(true)
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current
    if (state.pointerId !== event.pointerId) return

    const dx = event.clientX - state.startX
    const dy = event.clientY - state.startY

    if (!state.hasMoved) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
      if (Math.abs(dy) > Math.abs(dx)) {
        state.pointerId = null
        setIsDragging(false)
        setDragOffsetX(0)
        return
      }
      state.hasMoved = true
      if (!state.captured && stageRef.current) {
        try {
          stageRef.current.setPointerCapture(event.pointerId)
          state.captured = true
        } catch {
          // Ignore if capture is unsupported.
        }
      }
    }

    const clamped = Math.max(-180, Math.min(180, dx))
    setDragOffsetX(clamped)
  }

  const finishDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current
    if (state.pointerId !== event.pointerId) return

    const dx = event.clientX - state.startX
    const wasMoved = state.hasMoved

    if (state.captured && stageRef.current) {
      try {
        stageRef.current.releasePointerCapture(event.pointerId)
      } catch {
        // Ignore release errors.
      }
    }

    state.pointerId = null
    state.hasMoved = false
    state.captured = false
    setIsDragging(false)
    setDragOffsetX(0)

    if (wasMoved && Math.abs(dx) >= 48) {
      if (dx < 0) {
        goNext()
      } else {
        goPrev()
      }
    }
  }

  const activeCoupon = SAMPLE_COUPONS[activeIndex]
  const dragShiftRatio = isDragging ? dragOffsetX / 240 : 0

  return (
    <section
      id="featured-coupons"
      ref={sectionRef}
      aria-labelledby="featured-coupons-heading"
      className="savora-texture-forest relative overflow-hidden border-b border-showcase-border bg-showcase py-20 text-showcase-text sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div
          className="savora-reveal flex flex-col justify-between gap-6 md:flex-row md:items-end"
          data-visible={isVisible}
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.09em] text-showcase-eyebrow uppercase">
              Sample Vault Preview · Demonstration Data Only
            </p>
            <h2
              id="featured-coupons-heading"
              className="mt-3 text-showcase-text"
            >
              Indian offers,{' '}
              <span className="italic text-accent">layered for quick reach.</span>
            </h2>
          </div>

          <p className="max-w-[46ch] text-base text-showcase-muted">
            Preview how Savora formats INR terms and IST expiry dates across
            Swiggy, Blinkit, Myntra, Google Pay, and MakeMyTrip. These are
            sample demonstration tickets—add your own real codes inside your
            private vault.
          </p>
        </div>

        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Sample Indian shopping coupons"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          className="mt-12 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--showcase-text)]"
        >
          <p className="sr-only" aria-live="polite">
            Sample coupon {activeIndex + 1} of {total}: {activeCoupon.title} for{' '}
            {activeCoupon.platform} ({activeCoupon.category}),{' '}
            {activeCoupon.discountLabel}, {activeCoupon.expiryLabel}.
          </p>

          <div
            ref={stageRef}
            data-cursor="grab"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
            style={{
              perspective: prefersReducedMotion ? 'none' : '1400px',
              touchAction: 'pan-y',
            }}
            className="relative mx-auto flex h-[450px] w-full max-w-5xl select-none items-center justify-center sm:h-[460px]"
          >
            {SAMPLE_COUPONS.map((coupon, index) => {
              const offset = getCircularOffset(index, activeIndex, total)
              const visualOffset = offset + dragShiftRatio
              const absOffset = Math.abs(offset)
              const isActive = offset === 0
              const palette = getCardPaletteClasses(coupon.tone)
              const isCopied = copiedId === coupon.id

              const translateXPercent = prefersReducedMotion
                ? offset * 52
                : visualOffset * 52
              const translateZ = prefersReducedMotion
                ? 0
                : -Math.abs(visualOffset) * 125
              const rotateY = prefersReducedMotion
                ? 0
                : Math.max(-28, Math.min(28, -visualOffset * 13))
              const scale = prefersReducedMotion
                ? isActive
                  ? 1
                  : 0.9
                : Math.max(0.76, 1 - Math.abs(visualOffset) * 0.11)
              const opacity =
                absOffset === 0 ? 1 : absOffset === 1 ? 0.88 : 0.45
              const zIndex = 30 - absOffset * 10

              return (
                <article
                  key={coupon.id}
                  aria-hidden={!isActive}
                  onClick={() => {
                    if (!isActive && Math.abs(dragOffsetX) < 8) {
                      setActiveIndex(index)
                    }
                  }}
                  style={{
                    transform: `translate3d(${translateXPercent}%, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                    opacity,
                    zIndex,
                    transition:
                      isDragging || prefersReducedMotion
                        ? 'none'
                        : 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease',
                  }}
                  className={[
                    'absolute w-[min(86vw,340px)] sm:w-[385px] md:w-[410px]',
                    'rounded-lg border p-6 shadow-lg sm:p-7',
                    !isActive ? 'cursor-pointer' : '',
                    palette.card,
                  ].join(' ')}
                >
                  {/* Ticket top metadata */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={[
                          'inline-flex items-center rounded-pill px-3 py-1 text-xs font-semibold tracking-[0.08em] uppercase',
                          palette.badge,
                        ].join(' ')}
                      >
                        {coupon.platform}
                      </span>
                      <span
                        className={[
                          'text-xs font-medium tracking-[0.04em]',
                          palette.muted,
                        ].join(' ')}
                      >
                        {coupon.category}
                      </span>
                    </div>

                    <span
                      className={[
                        'inline-flex items-center gap-1 rounded-pill border px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.06em] uppercase',
                        palette.divider,
                        palette.muted,
                      ].join(' ')}
                    >
                      Sample
                    </span>
                  </div>

                  {/* Discount & Title */}
                  <div className="mt-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p
                        className={[
                          'font-display text-[clamp(2rem,3.6vw,2.65rem)] leading-none tracking-[-0.02em] tabular-nums',
                          palette.discount,
                        ].join(' ')}
                      >
                        {coupon.discountLabel}
                      </p>
                      <span
                        className={[
                          'inline-flex items-center gap-1.5 text-xs font-medium tabular-nums',
                          palette.muted,
                        ].join(' ')}
                      >
                        <Clock size={13} aria-hidden="true" />
                        {coupon.expiryLabel}
                      </span>
                    </div>

                    <h3
                      className={[
                        'mt-2.5 text-[1.4rem] leading-[1.2]',
                        palette.title,
                      ].join(' ')}
                    >
                      {coupon.title}
                    </h3>
                    <p
                      className={[
                        'mt-2 text-sm leading-relaxed',
                        palette.muted,
                      ].join(' ')}
                    >
                      {coupon.description}
                    </p>
                  </div>

                  {/* Perforated ticket divider with punched side notches */}
                  <div className="relative my-5 flex items-center">
                    <span
                      aria-hidden="true"
                      className="absolute -left-9 h-6 w-6 rounded-full bg-showcase sm:-left-10"
                    />
                    <div
                      className={[
                        'w-full border-t border-dashed',
                        palette.divider,
                      ].join(' ')}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -right-9 h-6 w-6 rounded-full bg-showcase sm:-right-10"
                    />
                  </div>

                  {/* Terms + Code copy action */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs font-medium tabular-nums">
                      <p>
                        {coupon.minOrderLabel} · {coupon.capLabel}
                      </p>
                      <p className={['mt-0.5', palette.muted].join(' ')}>
                        Sample date: {coupon.expiryDateLabel} (IST)
                      </p>
                    </div>

                    <button
                      type="button"
                      tabIndex={isActive ? 0 : -1}
                      onClick={(event) => {
                        event.stopPropagation()
                        void handleCopyCode(coupon)
                      }}
                      className={[
                        'inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-semibold tracking-[0.06em] uppercase tabular-nums transition-colors duration-200 motion-reduce:transition-none',
                        coupon.tone === 'forest'
                          ? 'focus-visible:outline-[var(--ticket-forest-text)]'
                          : '',
                        palette.codeBox,
                      ].join(' ')}
                      aria-label={`Copy sample code ${coupon.code} for ${coupon.platform}`}
                    >
                      <span>{isCopied ? 'Copied!' : coupon.code}</span>
                      <span
                        className={[
                          'inline-flex h-5 w-5 items-center justify-center rounded-sm',
                          palette.copyBadge,
                        ].join(' ')}
                      >
                        {isCopied ? (
                          <Check size={12} aria-hidden="true" />
                        ) : (
                          <Copy size={12} aria-hidden="true" />
                        )}
                      </span>
                    </button>
                  </div>
                </article>
              )
            })}
          </div>

          {/* Carousel Controls */}
          <div className="mt-6 flex flex-col items-center justify-between gap-5 sm:flex-row">
            <div
              className="flex items-center gap-2.5"
              role="group"
              aria-label="Carousel pagination"
            >
              {SAMPLE_COUPONS.map((coupon, index) => {
                const isSelected = index === activeIndex
                return (
                  <button
                    key={coupon.id}
                    type="button"
                    aria-label={`Show sample coupon ${index + 1}: ${coupon.title}`}
                    aria-current={isSelected ? 'true' : undefined}
                    onClick={() => setActiveIndex(index)}
                    className={[
                      'h-2.5 rounded-pill transition-all duration-200 focus-visible:outline-[var(--showcase-text)] motion-reduce:transition-none',
                      isSelected
                        ? 'w-8 bg-accent'
                        : 'w-2.5 bg-[var(--showcase-text)]/35 hover:bg-[var(--showcase-text)]/65',
                    ].join(' ')}
                  />
                )
              })}
            </div>

            <div className="flex items-center gap-3">
              <span className="mr-1 text-sm font-medium text-showcase-muted tabular-nums">
                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(total).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous coupon"
                className="inline-flex h-11 w-11 items-center justify-center rounded-pill border border-[var(--showcase-control-border)] bg-[var(--showcase-control-bg)] text-showcase-text transition-colors duration-200 hover:border-accent hover:text-accent focus-visible:outline-[var(--showcase-text)] motion-reduce:transition-none"
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next coupon"
                className="inline-flex h-11 w-11 items-center justify-center rounded-pill border border-[var(--showcase-control-border)] bg-[var(--showcase-control-bg)] text-showcase-text transition-colors duration-200 hover:border-accent hover:text-accent focus-visible:outline-[var(--showcase-text)] motion-reduce:transition-none"
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
