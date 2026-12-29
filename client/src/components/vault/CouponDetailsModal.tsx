import { useEffect, useRef, useState } from 'react'
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Pencil,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react'
import type { CouponRecord } from '../../types/coupon'
import {
  copyTextToClipboard,
  formatDateIST,
  formatDiscountLabel,
  formatINR,
  formatValidityLabel,
  getCouponStatus,
} from '../../utils/formatters'

interface CouponDetailsModalProps {
  coupon: CouponRecord
  isTogglingUsed: boolean
  onClose: () => void
  onEdit: (coupon: CouponRecord) => void
  onDelete: (coupon: CouponRecord) => void
  onToggleUsed: (coupon: CouponRecord) => void
}

export function CouponDetailsModal({
  coupon,
  isTogglingUsed,
  onClose,
  onEdit,
  onDelete,
  onToggleUsed,
}: CouponDetailsModalProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const timerRef = useRef<number | null>(null)
  const copied = copiedId === coupon._id

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const status = getCouponStatus(coupon)
  const validity = formatValidityLabel(coupon.expiryDate, coupon.isUsed)
  const discountLabel = formatDiscountLabel(
    coupon.discountType,
    coupon.discountValue,
  )

  const handleCopy = async () => {
    if (!coupon.code) return
    await copyTextToClipboard(coupon.code)
    setCopiedId(coupon._id)
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
    }
    timerRef.current = window.setTimeout(() => {
      setCopiedId(null)
    }, 2000)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="coupon-details-heading"
      onClick={onClose}
    >
      <div
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-xl border border-border bg-surface p-6 text-text shadow-lg sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-pill bg-primary px-3 py-1 text-xs font-semibold tracking-[0.07em] text-primary-foreground uppercase">
              {coupon.platform}
            </span>
            <span className="inline-flex items-center rounded-pill border border-border bg-background px-2.5 py-0.5 text-xs font-medium text-text-muted">
              {coupon.category || 'Lifestyle'}
            </span>
            <span
              className={[
                'inline-flex items-center rounded-pill border px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.07em] uppercase',
                status === 'used'
                  ? 'border-border-strong bg-surface-muted text-text-muted'
                  : status === 'expired'
                    ? 'border-accent bg-coral-tint text-accent-text'
                    : 'border-border bg-surface-muted text-primary-text',
              ].join(' ')}
            >
              {status}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-pill border border-border bg-background text-text-muted transition-colors hover:border-accent hover:text-text"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5">
          <p className="font-display text-4xl leading-none text-headline-accent tabular-nums">
            {discountLabel}
          </p>
          <h2 id="coupon-details-heading" className="mt-2.5 text-2xl text-text">
            {coupon.title}
          </h2>
          <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-text-muted tabular-nums">
            <Clock size={14} aria-hidden="true" />
            {validity.label} · {formatDateIST(coupon.expiryDate)} (IST)
          </p>
        </div>

        {/* Perforated divider */}
        <div className="my-6 border-t border-dashed border-border-strong" />

        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div className="rounded-md border border-border bg-background p-3.5">
            <dt className="text-xs font-semibold tracking-[0.07em] text-text-muted uppercase">
              Discount type
            </dt>
            <dd className="mt-1 font-medium text-text">
              {coupon.discountType === 'percentage'
                ? 'Percentage discount (%)'
                : 'Flat INR discount (₹)'}
            </dd>
          </div>

          <div className="rounded-md border border-border bg-background p-3.5">
            <dt className="text-xs font-semibold tracking-[0.07em] text-text-muted uppercase">
              Minimum order value
            </dt>
            <dd className="mt-1 font-medium text-text tabular-nums">
              {coupon.minOrderValue > 0
                ? formatINR(coupon.minOrderValue)
                : '₹0 (No minimum)'}
            </dd>
          </div>

          <div className="rounded-md border border-border bg-background p-3.5">
            <dt className="text-xs font-semibold tracking-[0.07em] text-text-muted uppercase">
              Maximum discount
            </dt>
            <dd className="mt-1 font-medium text-text tabular-nums">
              {coupon.maxDiscount !== undefined && coupon.maxDiscount !== null
                ? formatINR(coupon.maxDiscount)
                : 'No cap specified'}
            </dd>
          </div>

          <div className="rounded-md border border-border bg-background p-3.5">
            <dt className="text-xs font-semibold tracking-[0.07em] text-text-muted uppercase">
              Saved on (IST)
            </dt>
            <dd className="mt-1 font-medium text-text tabular-nums">
              {formatDateIST(coupon.createdAt)}
            </dd>
          </div>
        </dl>

        {/* Code box */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-background p-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.08em] text-text-muted uppercase">
              Coupon Code
            </p>
            <p className="mt-1 font-semibold tracking-wider text-text uppercase tabular-nums">
              {coupon.code || 'No code required'}
            </p>
          </div>

          {coupon.code && (
            <button
              type="button"
              onClick={() => void handleCopy()}
              className={[
                'inline-flex items-center gap-2 rounded-pill px-4 py-2 text-xs font-semibold tracking-[0.06em] uppercase transition-colors',
                copied
                  ? 'bg-accent text-accent-foreground'
                  : 'bg-primary text-primary-foreground hover:bg-primary-hover',
              ].join(' ')}
            >
              {copied ? (
                <>
                  <Check size={14} aria-hidden="true" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy size={14} aria-hidden="true" />
                  Copy code
                </>
              )}
            </button>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <button
            type="button"
            disabled={isTogglingUsed}
            onClick={() => onToggleUsed(coupon)}
            className="inline-flex items-center gap-1.5 rounded-pill border border-border-strong bg-background px-4 py-2 text-xs font-semibold text-text transition-colors hover:border-accent disabled:opacity-60"
          >
            {coupon.isUsed ? (
              <>
                <RotateCcw size={14} aria-hidden="true" />
                {isTogglingUsed ? 'Updating...' : 'Mark as Active'}
              </>
            ) : (
              <>
                <CheckCircle2 size={14} aria-hidden="true" />
                {isTogglingUsed ? 'Updating...' : 'Mark as Used'}
              </>
            )}
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose()
                onEdit(coupon)
              }}
              className="inline-flex items-center gap-1.5 rounded-pill border border-border-strong bg-background px-4 py-2 text-xs font-semibold text-text transition-colors hover:border-accent"
            >
              <Pencil size={13} aria-hidden="true" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => {
                onClose()
                onDelete(coupon)
              }}
              className="inline-flex items-center gap-1.5 rounded-pill border border-accent bg-coral-tint px-4 py-2 text-xs font-semibold text-accent-text transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <Trash2 size={13} aria-hidden="true" />
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
