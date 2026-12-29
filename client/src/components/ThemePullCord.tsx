import { useEffect, useRef, useState } from 'react'
import type { ThemeMode } from '../hooks/useTheme'

interface ThemePullCordProps {
  theme: ThemeMode
  onToggle: () => void
}

const DESKTOP_BASE_CORD = 76
const MOBILE_BASE_CORD = 28
const PULL_THRESHOLD = 44
const MAX_PULL = 88

export function ThemePullCord({ theme, onToggle }: ThemePullCordProps) {
  const [pullY, setPullY] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [isCompactViewport, setIsCompactViewport] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(max-width: 767px)').matches
  })
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  const handleRef = useRef<HTMLButtonElement | null>(null)
  const dragRef = useRef<{
    pointerId: number | null
    startY: number
    hasMoved: boolean
    currentPull: number
  }>({
    pointerId: null,
    startY: 0,
    hasMoved: false,
    currentPull: 0,
  })
  const suppressClickRef = useRef(false)
  const dipTimerRef = useRef<number | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return

    const compactMedia = window.matchMedia('(max-width: 767px)')
    const motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)')

    const onCompactChange = () => setIsCompactViewport(compactMedia.matches)
    const onMotionChange = () => setPrefersReducedMotion(motionMedia.matches)

    compactMedia.addEventListener('change', onCompactChange)
    motionMedia.addEventListener('change', onMotionChange)

    return () => {
      compactMedia.removeEventListener('change', onCompactChange)
      motionMedia.removeEventListener('change', onMotionChange)
      if (dipTimerRef.current !== null) {
        window.clearTimeout(dipTimerRef.current)
      }
    }
  }, [])

  const triggerSpringDipAndToggle = () => {
    onToggle()
    if (prefersReducedMotion) return

    if (dipTimerRef.current !== null) {
      window.clearTimeout(dipTimerRef.current)
    }
    setPullY(26)
    dipTimerRef.current = window.setTimeout(() => {
      setPullY(0)
    }, 130)
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return

    if (dipTimerRef.current !== null) {
      window.clearTimeout(dipTimerRef.current)
      dipTimerRef.current = null
    }

    dragRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      hasMoved: false,
      currentPull: 0,
    }
    setIsDragging(true)

    try {
      handleRef.current?.setPointerCapture(event.pointerId)
    } catch {
      // Ignore if pointer capture is unsupported.
    }
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    const state = dragRef.current
    if (state.pointerId !== event.pointerId) return

    const rawDy = Math.max(0, event.clientY - state.startY)
    if (rawDy >= 6) {
      state.hasMoved = true
    }

    const damped =
      rawDy <= 62 ? rawDy : 62 + (rawDy - 62) * 0.36
    const clamped = Math.min(MAX_PULL, damped)
    state.currentPull = clamped
    setPullY(clamped)
  }

  const finishPull = (
    event: React.PointerEvent<HTMLButtonElement>,
    canceled: boolean,
  ) => {
    const state = dragRef.current
    if (state.pointerId !== event.pointerId) return

    try {
      if (handleRef.current?.hasPointerCapture(event.pointerId)) {
        handleRef.current.releasePointerCapture(event.pointerId)
      }
    } catch {
      // Ignore release errors.
    }

    const wasDragged = state.hasMoved
    const finalPull = state.currentPull

    state.pointerId = null
    state.hasMoved = false
    state.currentPull = 0
    setIsDragging(false)
    setPullY(0)

    if (wasDragged) {
      suppressClickRef.current = true
      window.setTimeout(() => {
        suppressClickRef.current = false
      }, 60)

      if (!canceled && finalPull >= PULL_THRESHOLD) {
        onToggle()
      }
    }
  }

  const handleClick = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false
      return
    }
    triggerSpringDipAndToggle()
  }

  const baseCordLength = isCompactViewport ? MOBILE_BASE_CORD : DESKTOP_BASE_CORD
  const cordLength = Math.round(baseCordLength + pullY)
  const thresholdReached = pullY >= PULL_THRESHOLD
  const isDark = theme === 'dark'
  const labelText = isDark ? 'Pull for light mode!' : 'Pull for dark mode!'
  const actionAriaLabel = isDark
    ? 'Theme pull-cord switch. Currently dark mode. Activate or pull down to switch to light mode.'
    : 'Theme pull-cord switch. Currently light mode. Activate or pull down to switch to dark mode.'

  const springTransition =
    isDragging || prefersReducedMotion
      ? 'none'
      : 'height 520ms cubic-bezier(0.34, 1.56, 0.64, 1), transform 520ms cubic-bezier(0.34, 1.56, 0.64, 1)'

  return (
    <div className="pointer-events-none fixed top-[64px] right-3 z-50 flex flex-col items-center md:top-0 md:right-5 xl:right-8">
      <span className="sr-only" aria-live="polite">
        {isDark ? 'Dark mode active' : 'Light mode active'}
      </span>

      {/* Subtle handwritten note next to desktop cord below navbar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[72px] right-12 hidden w-32 -rotate-6 select-none md:block"
      >
        <p className="rounded-md bg-background/85 px-2 py-0.5 text-right font-display text-[0.8125rem] leading-tight italic text-text-muted backdrop-blur-xs">
          {labelText}
        </p>
        <svg
          width="36"
          height="20"
          viewBox="0 0 36 20"
          fill="none"
          className="mt-0.5 ml-auto text-accent-text"
        >
          <path
            d="M3 4C14 4 23 8 30 16M30 16L24.5 15.5M30 16L29.5 10.5"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Top anchor cap */}
      <span
        aria-hidden="true"
        className="h-1.5 w-5 rounded-b-pill border-x border-b border-border-strong bg-surface shadow-sm"
      />

      {/* Stretching vertical cord */}
      <div
        aria-hidden="true"
        style={{
          height: `${cordLength}px`,
          transition: springTransition,
        }}
        className="relative flex w-3 justify-center overflow-visible"
      >
        <div
          className={[
            'h-full w-[2px] rounded-full transition-colors duration-200',
            thresholdReached ? 'bg-accent' : 'bg-border-strong',
          ].join(' ')}
        />
      </div>

      {/* Perforated coupon-ticket handle */}
      <button
        ref={handleRef}
        type="button"
        data-cursor-force="grab"
        aria-pressed={isDark}
        aria-label={actionAriaLabel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishPull(e, false)}
        onPointerCancel={(e) => finishPull(e, true)}
        onClick={handleClick}
        style={{
          touchAction: 'none',
          transform: prefersReducedMotion
            ? 'none'
            : `rotate(${thresholdReached ? -4 : 0}deg) scale(${isDragging ? 1.05 : 1})`,
          transition: springTransition,
        }}
        className={[
          'pointer-events-auto group relative -mt-0.5 flex flex-col items-center rounded-md border p-1.5 shadow-md select-none',
          'focus-visible:outline-2 focus-visible:outline-offset-4',
          thresholdReached
            ? 'border-accent bg-accent text-accent-foreground'
            : 'border-border-strong bg-surface text-text hover:border-accent',
        ].join(' ')}
      >
        {/* Brass/coral grommet ring */}
        <span
          aria-hidden="true"
          className={[
            'mb-1 h-2 w-2 rounded-full border',
            thresholdReached
              ? 'border-accent-foreground bg-surface'
              : 'border-accent bg-background',
          ].join(' ')}
        />

        {/* Mini perforated coupon ticket SVG */}
        <svg
          width="28"
          height="38"
          viewBox="0 0 28 38"
          fill="none"
          aria-hidden="true"
          className="block"
        >
          <path
            d="M3 1.5C1.9 1.5 1 2.4 1 3.5V15C2.65 15 4 16.35 4 18C4 19.65 2.65 21 1 21V34.5C1 35.6 1.9 36.5 3 36.5H25C26.1 36.5 27 35.6 27 34.5V21C25.35 21 24 19.65 24 18C24 16.35 25.35 15 27 15V3.5C27 2.4 26.1 1.5 25 1.5H3Z"
            fill={thresholdReached ? 'var(--brand-accent)' : 'var(--brand-primary)'}
            stroke={
              thresholdReached
                ? 'var(--brand-on-accent)'
                : 'var(--brand-on-primary)'
            }
            strokeWidth="1.25"
          />
          <path
            d="M5 18H23"
            stroke={
              thresholdReached
                ? 'var(--brand-on-accent)'
                : 'var(--brand-on-primary)'
            }
            strokeWidth="1.15"
            strokeDasharray="2 2"
            strokeLinecap="round"
            opacity="0.7"
          />
          {isDark ? (
            /* Crescent moon / light hint */
            <path
              d="M16.5 9.2A4.2 4.2 0 1 1 11.4 14.3A3.4 3.4 0 0 0 16.5 9.2Z"
              fill={
                thresholdReached
                  ? 'var(--brand-on-accent)'
                  : 'var(--brand-accent)'
              }
            />
          ) : (
            /* Sun / warmth emblem */
            <circle
              cx="14"
              cy="10.5"
              r="3.2"
              fill={
                thresholdReached
                  ? 'var(--brand-on-accent)'
                  : 'var(--brand-accent)'
              }
            />
          )}
          {/* Grip lines at ticket stub */}
          <path
            d="M9.5 25.5H18.5M11 29H17"
            stroke={
              thresholdReached
                ? 'var(--brand-on-accent)'
                : 'var(--brand-on-primary)'
            }
            strokeWidth="1.35"
            strokeLinecap="round"
            opacity="0.9"
          />
        </svg>
      </button>
    </div>
  )
}
