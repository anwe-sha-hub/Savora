import { useEffect, useRef, useState } from 'react'
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  Pencil,
  RotateCcw,
  Trash2,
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

interface CouponTicketCardProps {
  coupon: CouponRecord
  isTogglingUsed: boolean
  onViewDetails: (coupon: CouponRecord) => void
  onEdit: (coupon: CouponRecord) => void
  onDelete: (coupon: CouponRecord) => void
  onToggleUsed: (coupon: CouponRecord) => void
  onCopied?: (coupon: CouponRecord) => void
}

export function CouponTicketCard({
  coupon,
  isTogglingUsed,
  onViewDetails,
  onEdit,
  onDelete,
  onToggleUsed,
  onCopied,
}: CouponTicketCardProps) {
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  const status = getCouponStatus(coupon)
  const validity = formatValidityLabel(coupon.expiryDate, coupon.isUsed)
  const expiryDateText = formatDateIST(coupon.expiryDate)
  const discountLabel = formatDiscountLabel(
    coupon.discountType,
    coupon.discountValue,
  )

  const handleCopy = async () => {
    if (!coupon.code) return
    await copyTextToClipboard(coupon.code)
    setCopied(true)
    onCopied?.(coupon)
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false)
    }, 2000)
  }

  const statusBadge =
    status === 'used'
      ? {
          label: 'Used',
          classes: 'border-border-strong bg-surface-muted text-text-muted',
        }
      : status === 'expired'
        ? {
            label: 'Expired',
            classes: 'border-accent bg-coral-tint text-accent-text',
          }
        : {
            label: 'Active',
            classes: 'border-border bg-surface-muted text-primary-text',
          }

  return (
    <article
      className={[
        'group relative flex flex-col justify-between rounded-lg border bg-surface p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0',
        status === 'used'
          ? 'border-border/80 opacity-90'
          : status === 'expired'
            ? 'border-accent/60'
            : 'border-border hover:border-border-strong',
      ].join(' ')}
    >
      <div>
        {/* Top row: Platform, Category & Status */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-pill bg-primary px-3 py-1 text-xs font-semibold tracking-[0.07em] text-primary-foreground uppercase">
              {coupon.platform}
            </span>
            <span className="inline-flex items-center rounded-pill border border-border bg-background px-2.5 py-0.5 text-xs font-medium text-text-muted">
              {coupon.category || 'Lifestyle'}
            </span>
          </div>

          <span
            className={[
              'inline-flex items-center rounded-pill border px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.07em] uppercase',
              statusBadge.classes,
            ].join(' ')}
          >
            {statusBadge.label}
          </span>
        </div>

        {/* Discount Display & Title */}
        <div className="mt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p
              className={[
                'font-display text-[clamp(1.85rem,3vw,2.35rem)] leading-none tracking-[-0.02em] tabular-nums',
                status === 'active'
                  ? 'text-headline-accent'
                  : 'text-text-muted',
              ].join(' ')}
            >
              {discountLabel}
            </p>
            <span className="text-xs font-medium text-text-muted">
              {coupon.discountType === 'percentage' ? 'Percentage' : 'Flat INR'}
            </span>
          </div>

          <h3 className="mt-2.5 text-[1.35rem] leading-[1.22] text-text">
            {coupon.title}
          </h3>
        </div>

        {/* Terms & Expiry */}
        <div className="mt-4 space-y-1.5 text-xs font-medium text-text-muted tabular-nums">
          <p className="text-text">
            {coupon.minOrderValue > 0
              ? `Min order ${formatINR(coupon.minOrderValue)}`
              : 'No minimum order'}
            {coupon.maxDiscount !== undefined && coupon.maxDiscount !== null
              ? ` · Max discount ${formatINR(coupon.maxDiscount)}`
              : ''}
          </p>
          <p
            className={[
              'inline-flex items-center gap-1.5',
              validity.isUrgent || validity.isExpired
                ? 'text-accent-text'
                : 'text-text-muted',
            ].join(' ')}
          >
            <Clock size={13} aria-hidden="true" />
            <span>
              {validity.label} · {expiryDateText} (IST)
            </span>
          </p>
        </div>
      </div>

      {/* Perforated ticket divider */}
      <div className="relative my-5 flex items-center">
        <span
          aria-hidden="true"
          className="absolute -left-9 h-6 w-6 rounded-full border-r border-border bg-background"
        />
        <div className="w-full border-t border-dashed border-border-strong/70" />
        <span
          aria-hidden="true"
          className="absolute -right-9 h-6 w-6 rounded-full border-l border-border bg-background"
        />
      </div>

      {/* Bottom ticket stub: Code copy + management actions */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {coupon.code ? (
            <button
              type="button"
              onClick={() => void handleCopy()}
              aria-label={`Copy coupon code ${coupon.code} for ${coupon.platform}`}
              className={[
                'inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-semibold tracking-[0.06em] uppercase tabular-nums transition-colors duration-200 motion-reduce:transition-none',
                copied
                  ? 'border-accent bg-accent text-accent-foreground'
                  : 'border-border-strong bg-background text-text hover:border-accent hover:text-primary-text',
              ].join(' ')}
            >
              <span>{copied ? 'Copied!' : coupon.code}</span>
              {copied ? (
                <Check size={14} aria-hidden="true" />
              ) : (
                <Copy size={14} aria-hidden="true" />
              )}
            </button>
          ) : (
            <span className="inline-flex items-center rounded-md border border-dashed border-border px-3 py-2 text-xs font-medium text-text-muted">
              No code required
            </span>
          )}

          <button
            type="button"
            disabled={isTogglingUsed}
            onClick={() => onToggleUsed(coupon)}
            className={[
              'inline-flex items-center gap-1.5 rounded-pill border px-3 py-1.5 text-xs font-semibold transition-colors duration-200 disabled:opacity-60 motion-reduce:transition-none',
              coupon.isUsed
                ? 'border-border-strong bg-surface-elevated text-text hover:border-accent hover:text-primary-text'
                : 'border-border bg-surface-muted text-primary-text hover:border-accent',
            ].join(' ')}
          >
            {coupon.isUsed ? (
              <>
                <RotateCcw size={13} aria-hidden="true" />
                {isTogglingUsed ? 'Updating...' : 'Mark Active'}
              </>
            ) : (
              <>
                <CheckCircle2 size={13} aria-hidden="true" />
                {isTogglingUsed ? 'Updating...' : 'Mark Used'}
              </>
            )}
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-3">
          <button
            type="button"
            onClick={() => onViewDetails(coupon)}
            className="inline-flex items-center gap-1.5 rounded-sm px-1.5 py-1 text-xs font-medium text-text-muted transition-colors hover:text-primary-text"
          >
            <Eye size={14} aria-hidden="true" />
            Details
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onEdit(coupon)}
              className="inline-flex items-center gap-1.5 rounded-sm px-1.5 py-1 text-xs font-medium text-text-muted transition-colors hover:text-primary-text"
            >
              <Pencil size={13} aria-hidden="true" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete(coupon)}
              className="inline-flex items-center gap-1.5 rounded-sm px-1.5 py-1 text-xs font-medium text-accent-text transition-colors hover:underline"
            >
              <Trash2 size={13} aria-hidden="true" />
              Delete
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
