import { useEffect, useRef, useState } from 'react'

type CursorMode = 'default' | 'pointer' | 'grab' | 'grabbing'

const SLEEP_TIMEOUT_MS = 8000
const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, label[for], summary, [tabindex]:not([tabindex="-1"])'

export function CouponCursor() {
  const [isDesktopPointer, setIsDesktopPointer] = useState(() => {
    if (typeof window === 'undefined') return false
    return (
      window.matchMedia('(pointer: fine)').matches &&
      window.matchMedia('(hover: hover)').matches
    )
  })
  const [isVisible, setIsVisible] = useState(false)
  const [mode, setMode] = useState<CursorMode>('default')
  const [isSleeping, setIsSleeping] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  const cursorRef = useRef<HTMLDivElement | null>(null)
  const targetPosRef = useRef({ x: -100, y: -100 })
  const currentPosRef = useRef({ x: -100, y: -100 })
  const rafIdRef = useRef<number | null>(null)
  const sleepTimerRef = useRef<number | null>(null)
  const isGrabbingRef = useRef(false)
  const isActiveClassRef = useRef(false)
  const isVisibleRef = useRef(false)

  useEffect(() => {
    if (typeof window === 'undefined') return

    const fineMedia = window.matchMedia('(pointer: fine)')
    const hoverMedia = window.matchMedia('(hover: hover)')
    const motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)')

    const updateCapabilities = () => {
      const enabled = fineMedia.matches && hoverMedia.matches
      setIsDesktopPointer(enabled)
      if (!enabled) {
        isVisibleRef.current = false
        setIsVisible(false)
        setIsSleeping(false)
      }
    }

    const updateMotion = () => {
      setPrefersReducedMotion(motionMedia.matches)
    }

    fineMedia.addEventListener('change', updateCapabilities)
    hoverMedia.addEventListener('change', updateCapabilities)
    motionMedia.addEventListener('change', updateMotion)

    return () => {
      fineMedia.removeEventListener('change', updateCapabilities)
      hoverMedia.removeEventListener('change', updateCapabilities)
      motionMedia.removeEventListener('change', updateMotion)
    }
  }, [])

  useEffect(() => {
    if (!isDesktopPointer) {
      document.documentElement.classList.remove('savora-cursor-active')
      isActiveClassRef.current = false
      isVisibleRef.current = false
      return
    }

    const setCursorClass = (enabled: boolean) => {
      if (enabled && !isActiveClassRef.current) {
        document.documentElement.classList.add('savora-cursor-active')
        isActiveClassRef.current = true
      } else if (!enabled && isActiveClassRef.current) {
        document.documentElement.classList.remove('savora-cursor-active')
        isActiveClassRef.current = false
      }
    }

    const clearSleepTimer = () => {
      if (sleepTimerRef.current !== null) {
        window.clearTimeout(sleepTimerRef.current)
        sleepTimerRef.current = null
      }
    }

    const resetSleepTimer = () => {
      clearSleepTimer()
      setIsSleeping(false)
      sleepTimerRef.current = window.setTimeout(() => {
        setIsSleeping(true)
      }, SLEEP_TIMEOUT_MS)
    }

    const resolveMode = (target: EventTarget | null): CursorMode => {
      const element = target instanceof Element ? target : null
      if (!element) return 'default'
      if (element.closest('[data-cursor-force="grab"]')) {
        return isGrabbingRef.current ? 'grabbing' : 'grab'
      }
      if (element.closest(INTERACTIVE_SELECTOR)) return 'pointer'
      if (element.closest('[data-cursor="grab"]')) {
        return isGrabbingRef.current ? 'grabbing' : 'grab'
      }
      return 'default'
    }

    const syncCursorTransform = (x: number, y: number) => {
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`
      }
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        setCursorClass(false)
        clearSleepTimer()
        isVisibleRef.current = false
        setIsDesktopPointer(false)
        return
      }

      if (!isVisibleRef.current) {
        currentPosRef.current = { x: event.clientX, y: event.clientY }
        syncCursorTransform(event.clientX, event.clientY)
        isVisibleRef.current = true
        setIsVisible(true)
      }

      targetPosRef.current = { x: event.clientX, y: event.clientY }
      setCursorClass(true)
      setMode(resolveMode(event.target))
      resetSleepTimer()

      if (prefersReducedMotion) {
        currentPosRef.current = { x: event.clientX, y: event.clientY }
        syncCursorTransform(event.clientX, event.clientY)
      }
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        setCursorClass(false)
        clearSleepTimer()
        isVisibleRef.current = false
        setIsDesktopPointer(false)
        return
      }

      const element = event.target instanceof Element ? event.target : null
      if (
        element?.closest('[data-cursor-force="grab"]') ||
        (element?.closest('[data-cursor="grab"]') &&
          !element.closest(INTERACTIVE_SELECTOR))
      ) {
        isGrabbingRef.current = true
      }

      setMode(resolveMode(event.target))
      resetSleepTimer()
    }

    const handlePointerUp = (event: PointerEvent) => {
      isGrabbingRef.current = false
      setMode(resolveMode(event.target))
    }

    const handlePointerLeave = () => {
      isVisibleRef.current = false
      isGrabbingRef.current = false
      clearSleepTimer()
      setIsSleeping(false)
      setIsVisible(false)
      setCursorClass(false)
    }

    const handleTouchStart = () => {
      isVisibleRef.current = false
      clearSleepTimer()
      setCursorClass(false)
      setIsDesktopPointer(false)
    }

    const animate = () => {
      if (cursorRef.current && !prefersReducedMotion && isVisibleRef.current) {
        const current = currentPosRef.current
        const target = targetPosRef.current
        current.x += (target.x - current.x) * 0.28
        current.y += (target.y - current.y) * 0.28
        syncCursorTransform(current.x, current.y)
      }
      rafIdRef.current = window.requestAnimationFrame(animate)
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('pointerdown', handlePointerDown, { passive: true })
    window.addEventListener('pointerup', handlePointerUp, { passive: true })
    document.addEventListener('mouseleave', handlePointerLeave)
    window.addEventListener('blur', handlePointerLeave)
    window.addEventListener('touchstart', handleTouchStart, { passive: true })

    if (!prefersReducedMotion) {
      rafIdRef.current = window.requestAnimationFrame(animate)
    }

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('pointerup', handlePointerUp)
      document.removeEventListener('mouseleave', handlePointerLeave)
      window.removeEventListener('blur', handlePointerLeave)
      window.removeEventListener('touchstart', handleTouchStart)
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current)
      }
      clearSleepTimer()
      setCursorClass(false)
    }
  }, [isDesktopPointer, prefersReducedMotion])

  if (!isDesktopPointer) {
    return null
  }

  const isPointerMode = mode === 'pointer'
  const isGrabMode = mode === 'grab' || mode === 'grabbing'
  const isGrabbing = mode === 'grabbing'

  const ticketFill = isPointerMode
    ? 'var(--brand-accent)'
    : isGrabMode
      ? 'var(--ink-primary)'
      : 'var(--brand-primary)'
  const ticketStroke = isPointerMode
    ? 'var(--brand-on-accent)'
    : isGrabMode
      ? 'var(--bg-canvas)'
      : 'var(--brand-on-primary)'
  const eyeColor = ticketStroke

  const badgeTransform = isSleeping
    ? 'translate(-4px, 2px) rotate(6deg) scale(0.96)'
    : isGrabbing
      ? 'translate(-8px, -8px) rotate(-3deg) scale(0.92)'
      : isPointerMode
        ? 'translate(-6px, -6px) rotate(-9deg) scale(1.14)'
        : isGrabMode
          ? 'translate(-8px, -8px) rotate(0deg) scale(1.06)'
          : 'translate(-5px, -5px) rotate(-4deg) scale(1)'

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={[
        'pointer-events-none fixed top-0 left-0 z-[9999]',
        isVisible ? 'opacity-100' : 'opacity-0',
      ].join(' ')}
      style={{ willChange: 'transform' }}
    >
      <div
        className="relative"
        style={{
          transform: badgeTransform,
          transition: prefersReducedMotion
            ? 'none'
            : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {isSleeping && (
          <div className="pointer-events-none absolute -top-5 left-4 flex items-center gap-0.5 font-sans text-[10px] font-semibold tracking-tight text-accent-text select-none">
            <span className="savora-sleep-z inline-block rounded-pill bg-surface/95 px-1 shadow-sm">
              z
            </span>
            <span className="savora-sleep-z-delay inline-block rounded-pill bg-surface/95 px-1 text-[11px] shadow-sm">
              Z
            </span>
          </div>
        )}

        <svg
          width="36"
          height="26"
          viewBox="0 0 36 26"
          fill="none"
          className="drop-shadow-[0_4px_10px_rgba(22,40,33,0.22)]"
        >
          <path
            d="M4 2.5C2.62 2.5 1.5 3.62 1.5 5V9.2C3.3 9.2 4.75 10.65 4.75 12.5C4.75 14.35 3.3 15.8 1.5 15.8V20C1.5 21.38 2.62 22.5 4 22.5H32C33.38 22.5 34.5 21.38 34.5 20V15.8C32.7 15.8 31.25 14.35 31.25 12.5C31.25 10.65 32.7 9.2 34.5 9.2V5C34.5 3.62 33.38 2.5 32 2.5H4Z"
            fill={ticketFill}
            stroke={ticketStroke}
            strokeWidth="1.5"
          />

          <path
            d="M25.5 5.5V19.5"
            stroke={ticketStroke}
            strokeWidth="1.2"
            strokeDasharray="2 2.2"
            strokeLinecap="round"
            opacity="0.65"
          />

          {isSleeping ? (
            <>
              <path
                d="M9.5 11.7C10.3 12.9 11.7 12.9 12.5 11.7"
                stroke={eyeColor}
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <path
                d="M16.5 11.7C17.3 12.9 18.7 12.9 19.5 11.7"
                stroke={eyeColor}
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <circle cx="14.5" cy="15.3" r="1.05" fill="var(--brand-accent)" />
            </>
          ) : (
            <>
              <circle cx="11" cy="11.4" r="1.45" fill={eyeColor} />
              <circle cx="18" cy="11.4" r="1.45" fill={eyeColor} />
              <path
                d="M12.3 14.7C13.4 16 15.6 16 16.7 14.7"
                stroke={eyeColor}
                strokeWidth="1.35"
                strokeLinecap="round"
              />
            </>
          )}

          {isGrabMode ? (
            <path
              d="M29.8 10L28.2 12.5L29.8 15M31 10L32.6 12.5L31 15"
              stroke="var(--bg-canvas)"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : (
            <circle
              cx="30"
              cy="12.5"
              r="1.9"
              fill={
                isPointerMode
                  ? 'var(--brand-primary)'
                  : 'var(--brand-accent)'
              }
            />
          )}
        </svg>
      </div>
    </div>
  )
}
