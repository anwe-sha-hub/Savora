import { useEffect } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import type { CouponRecord } from '../../types/coupon'

interface DeleteCouponModalProps {
  coupon: CouponRecord | null
  isDeleting: boolean
  error: string | null
  onCancel: () => void
  onConfirm: (coupon: CouponRecord) => Promise<void>
}

export function DeleteCouponModal({
  coupon,
  isDeleting,
  error,
  onCancel,
  onConfirm,
}: DeleteCouponModalProps) {
  useEffect(() => {
    if (!coupon) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isDeleting) {
        onCancel()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [coupon, isDeleting, onCancel])

  if (!coupon) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-coupon-heading"
      onClick={() => {
        if (!isDeleting) onCancel()
      }}
    >
      <div
        className="w-full max-w-md rounded-xl border border-border bg-surface p-6 text-text shadow-lg sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-accent bg-coral-tint text-accent-text">
            <AlertTriangle size={18} aria-hidden="true" />
          </span>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onCancel}
            aria-label="Cancel deletion"
            className="inline-flex h-9 w-9 items-center justify-center rounded-pill border border-border bg-background text-text-muted transition-colors hover:border-accent hover:text-text"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <h2 id="delete-coupon-heading" className="mt-4 text-2xl text-text">
          Remove coupon from vault?
        </h2>
        <p className="mt-2 text-sm text-text-muted">
          You are about to permanently delete{' '}
          <strong className="font-semibold text-text">{coupon.title}</strong> (
          {coupon.platform}
          {coupon.code ? ` · ${coupon.code}` : ''}). This action cannot be
          undone.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-md border border-accent bg-coral-tint px-3.5 py-2.5 text-sm font-medium text-accent-text"
          >
            {error}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onCancel}
            className="inline-flex items-center justify-center rounded-pill border border-border-strong bg-background px-5 py-2.5 text-sm font-medium text-text transition-colors hover:border-accent"
          >
            Keep coupon
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={() => void onConfirm(coupon)}
            className="inline-flex items-center justify-center rounded-pill bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-hover disabled:opacity-60"
          >
            {isDeleting ? 'Deleting...' : 'Delete permanently'}
          </button>
        </div>
      </div>
    </div>
  )
}
