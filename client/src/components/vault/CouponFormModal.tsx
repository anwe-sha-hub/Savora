import { useEffect, useMemo, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import {
  COUPON_CATEGORIES,
  INDIAN_PLATFORMS,
  PLATFORM_DEFAULT_CATEGORY,
  PLATFORM_GROUPS,
  type CouponCategory,
  type CouponPayload,
  type CouponRecord,
  type DiscountType,
} from '../../types/coupon'
import {
  istDateStringToEndOfDayIso,
  toISTDateInputValue,
} from '../../utils/formatters'

interface CouponFormModalProps {
  initialCoupon?: CouponRecord | null
  isSubmitting: boolean
  serverError: string | null
  onClose: () => void
  onSubmit: (payload: CouponPayload) => Promise<void>
}

const OTHERS_OPTION = '__OTHER__'

function defaultExpiryDateInput(): string {
  const sevenDaysOut = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  return toISTDateInputValue(sevenDaysOut)
}

function findKnownPlatform(value: string): string | null {
  const normalized = value.trim().toLowerCase()
  if (!normalized) return null
  return (
    INDIAN_PLATFORMS.find((item) => item.toLowerCase() === normalized) ?? null
  )
}

export function CouponFormModal({
  initialCoupon,
  isSubmitting,
  serverError,
  onClose,
  onSubmit,
}: CouponFormModalProps) {
  const isEditing = Boolean(initialCoupon)
  const initialKnown = initialCoupon
    ? findKnownPlatform(initialCoupon.platform)
    : null

  const [title, setTitle] = useState(initialCoupon?.title ?? '')
  const [selectedPreset, setSelectedPreset] = useState<string>(() => {
    if (!initialCoupon) return ''
    return initialKnown ?? OTHERS_OPTION
  })
  const [customPlatform, setCustomPlatform] = useState(() => {
    if (!initialCoupon || initialKnown) return ''
    return initialCoupon.platform
  })
  const [platformSearch, setPlatformSearch] = useState('')
  const [category, setCategory] = useState<CouponCategory>(
    initialCoupon?.category || (isEditing ? 'Lifestyle' : 'Food'),
  )
  const [categoryTouched, setCategoryTouched] = useState(isEditing)
  const [code, setCode] = useState(initialCoupon?.code ?? '')
  const [discountType, setDiscountType] = useState<DiscountType>(
    initialCoupon?.discountType ?? 'percentage',
  )
  const [discountValue, setDiscountValue] = useState(
    initialCoupon ? String(initialCoupon.discountValue) : '',
  )
  const [minOrderValue, setMinOrderValue] = useState(
    initialCoupon ? String(initialCoupon.minOrderValue ?? 0) : '0',
  )
  const [maxDiscount, setMaxDiscount] = useState(
    initialCoupon?.maxDiscount !== undefined &&
      initialCoupon?.maxDiscount !== null
      ? String(initialCoupon.maxDiscount)
      : '',
  )
  const [expiryDate, setExpiryDate] = useState(() =>
    initialCoupon
      ? toISTDateInputValue(initialCoupon.expiryDate)
      : defaultExpiryDateInput(),
  )
  const [isUsed, setIsUsed] = useState(Boolean(initialCoupon?.isUsed))
  const [validationError, setValidationError] = useState<string | null>(null)

  const customPlatformInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isSubmitting, onClose])

  const filteredGroups = useMemo(() => {
    const query = platformSearch.trim().toLowerCase()
    if (!query) return PLATFORM_GROUPS

    return PLATFORM_GROUPS.map((group) => {
      const groupMatches = group.label.toLowerCase().includes(query)
      const matchingPlatforms = groupMatches
        ? group.platforms
        : group.platforms.filter((item) => item.toLowerCase().includes(query))
      return {
        ...group,
        platforms: matchingPlatforms,
      }
    }).filter((group) => group.platforms.length > 0)
  }, [platformSearch])

  const isOthersSelected = selectedPreset === OTHERS_OPTION
  const resolvedPlatform = isOthersSelected
    ? customPlatform.trim()
    : selectedPreset.trim()

  const handleSelectPlatform = (item: string) => {
    setSelectedPreset(item)
    setValidationError(null)
    if (!categoryTouched && PLATFORM_DEFAULT_CATEGORY[item]) {
      setCategory(PLATFORM_DEFAULT_CATEGORY[item])
    }
  }

  const handleSelectOthers = (prefillFromSearch = false) => {
    setSelectedPreset(OTHERS_OPTION)
    setValidationError(null)
    if (prefillFromSearch && platformSearch.trim()) {
      setCustomPlatform(platformSearch.trim())
    }
    window.requestAnimationFrame(() => {
      customPlatformInputRef.current?.focus()
    })
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setValidationError(null)

    const trimmedTitle = title.trim()
    const trimmedPlatform = resolvedPlatform
    const trimmedCode = code.trim().toUpperCase()
    const parsedDiscount = Number(discountValue)
    const parsedMinOrder = minOrderValue.trim() === '' ? 0 : Number(minOrderValue)
    const parsedMaxDiscount =
      maxDiscount.trim() === '' ? null : Number(maxDiscount)

    if (trimmedTitle.length < 2 || trimmedTitle.length > 120) {
      setValidationError('Coupon title must be between 2 and 120 characters.')
      return
    }
    if (!selectedPreset) {
      setValidationError(
        'Please select a platform, payment app, bank, or choose Others.',
      )
      return
    }
    if (trimmedPlatform.length < 2 || trimmedPlatform.length > 60) {
      setValidationError(
        'Platform or merchant name must be between 2 and 60 characters.',
      )
      return
    }
    if (trimmedCode.length > 50) {
      setValidationError('Coupon code cannot exceed 50 characters.')
      return
    }
    if (!Number.isFinite(parsedDiscount) || parsedDiscount < 0.01) {
      setValidationError('Discount value must be greater than 0.')
      return
    }
    if (discountType === 'percentage' && parsedDiscount > 100) {
      setValidationError('Percentage discount cannot exceed 100%.')
      return
    }
    if (!Number.isFinite(parsedMinOrder) || parsedMinOrder < 0) {
      setValidationError('Minimum order value cannot be negative.')
      return
    }
    if (
      parsedMaxDiscount !== null &&
      (!Number.isFinite(parsedMaxDiscount) || parsedMaxDiscount < 0)
    ) {
      setValidationError('Maximum discount cannot be negative.')
      return
    }
    if (!expiryDate) {
      setValidationError('Please select an expiry date (IST).')
      return
    }

    const payload: CouponPayload = {
      title: trimmedTitle,
      platform: trimmedPlatform,
      category,
      code: trimmedCode,
      discountType,
      discountValue: parsedDiscount,
      expiryDate: istDateStringToEndOfDayIso(expiryDate),
      minOrderValue: parsedMinOrder,
      maxDiscount: parsedMaxDiscount,
      isUsed,
    }

    await onSubmit(payload)
  }

  const errorText = validationError || serverError

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="coupon-form-title"
      onClick={() => {
        if (!isSubmitting) onClose()
      }}
    >
      <div
        className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-xl border border-border bg-surface p-6 text-text shadow-lg sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.09em] text-accent-text uppercase">
              {isEditing ? 'Update Vault Entry' : 'New Vault Entry'}
            </p>
            <h2 id="coupon-form-title" className="mt-1 text-2xl text-text">
              {isEditing ? 'Edit coupon details' : 'Save a coupon to your vault'}
            </h2>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-pill border border-border bg-background text-text-muted transition-colors hover:border-accent hover:text-text"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-5">
          {errorText && (
            <div
              role="alert"
              className="rounded-md border border-accent bg-coral-tint px-4 py-3 text-sm font-medium text-accent-text"
            >
              {errorText}
            </div>
          )}

          <div>
            <label
              htmlFor="coupon-title"
              className="block text-sm font-medium text-text"
            >
              Offer title
            </label>
            <input
              id="coupon-title"
              type="text"
              required
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Google Pay UPI Scratch Offer or HDFC Bank ₹250 Off"
              className="mt-1.5 w-full rounded-md border border-border-strong bg-background px-3.5 py-2.5 text-base text-text placeholder:text-text-muted/70 focus:border-accent focus:outline-none"
            />
          </div>

          {/* Platform & Merchant Selector */}
          <div className="space-y-3 rounded-lg border border-border bg-background p-4">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-medium text-text">
                  Platform, wallet, or bank
                </p>
                <p className="text-xs text-text-muted">
                  {resolvedPlatform
                    ? `Selected: ${resolvedPlatform}`
                    : 'Choose a quick-select option or pick Others.'}
                </p>
              </div>

              <div className="relative w-full sm:w-56">
                <Search
                  size={14}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-text-muted"
                />
                <input
                  type="search"
                  value={platformSearch}
                  onChange={(e) => setPlatformSearch(e.target.value)}
                  aria-label="Filter platforms, wallets, or banks"
                  placeholder="Search platform..."
                  className="w-full rounded-pill border border-border-strong bg-surface py-1.5 pr-3 pl-8 text-xs text-text placeholder:text-text-muted/75 focus:border-accent focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-3">
              {filteredGroups.map((group) => (
                <div key={group.id}>
                  <p className="text-[11px] font-semibold tracking-[0.08em] text-text-muted uppercase">
                    {group.label}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {group.platforms.map((item) => {
                      const selected =
                        !isOthersSelected &&
                        selectedPreset.toLowerCase() === item.toLowerCase()
                      return (
                        <button
                          key={item}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => handleSelectPlatform(item)}
                          className={[
                            'rounded-pill border px-2.5 py-1 text-xs font-medium transition-colors',
                            selected
                              ? 'border-accent bg-accent text-accent-foreground'
                              : 'border-border bg-surface text-text-muted hover:border-border-strong hover:text-text',
                          ].join(' ')}
                        >
                          {item}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}

              {/* Custom "Others" option always accessible */}
              <div className="border-t border-border pt-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    aria-pressed={isOthersSelected}
                    onClick={() => handleSelectOthers(false)}
                    className={[
                      'rounded-pill border px-3 py-1 text-xs font-semibold transition-colors',
                      isOthersSelected
                        ? 'border-accent bg-accent text-accent-foreground'
                        : 'border-border-strong bg-surface text-text hover:border-accent',
                    ].join(' ')}
                  >
                    Others (Custom platform)
                  </button>

                  {filteredGroups.length === 0 &&
                    platformSearch.trim().length >= 2 && (
                      <button
                        type="button"
                        onClick={() => handleSelectOthers(true)}
                        className="rounded-pill border border-border bg-surface-muted px-3 py-1 text-xs font-medium text-primary-text hover:border-accent"
                      >
                        Use &ldquo;{platformSearch.trim()}&rdquo;
                      </button>
                    )}
                </div>

                {isOthersSelected && (
                  <div className="mt-3">
                    <label
                      htmlFor="coupon-custom-platform"
                      className="block text-xs font-semibold tracking-[0.06em] text-text-muted uppercase"
                    >
                      Custom platform or merchant name
                    </label>
                    <input
                      ref={customPlatformInputRef}
                      id="coupon-custom-platform"
                      type="text"
                      required
                      maxLength={60}
                      value={customPlatform}
                      onChange={(e) => setCustomPlatform(e.target.value)}
                      placeholder="e.g., Tata Neu, IRCTC, BookMyShow, Slice"
                      className="mt-1.5 w-full rounded-md border border-border-strong bg-surface px-3.5 py-2 text-sm text-text placeholder:text-text-muted/70 focus:border-accent focus:outline-none"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="coupon-category"
                className="block text-sm font-medium text-text"
              >
                Category
              </label>
              <select
                id="coupon-category"
                value={category}
                onChange={(e) => {
                  setCategoryTouched(true)
                  setCategory(e.target.value as CouponCategory)
                }}
                className="mt-1.5 w-full rounded-md border border-border-strong bg-background px-3.5 py-2.5 text-base text-text focus:border-accent focus:outline-none"
              >
                {COUPON_CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="coupon-code"
                className="block text-sm font-medium text-text"
              >
                Coupon code <span className="text-text-muted">(optional)</span>
              </label>
              <input
                id="coupon-code"
                type="text"
                maxLength={50}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="e.g., GPAY100 or HDFCFEST"
                className="mt-1.5 w-full rounded-md border border-border-strong bg-background px-3.5 py-2.5 text-base uppercase tracking-wider text-text placeholder:normal-case placeholder:tracking-normal placeholder:text-text-muted/70 focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="coupon-discount-type"
                className="block text-sm font-medium text-text"
              >
                Discount type
              </label>
              <select
                id="coupon-discount-type"
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as DiscountType)}
                className="mt-1.5 w-full rounded-md border border-border-strong bg-background px-3.5 py-2.5 text-base text-text focus:border-accent focus:outline-none"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="flat">Flat INR (₹)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="coupon-discount-value"
                className="block text-sm font-medium text-text"
              >
                Value ({discountType === 'percentage' ? '%' : '₹'})
              </label>
              <input
                id="coupon-discount-value"
                type="number"
                required
                step="any"
                min="0.01"
                max={discountType === 'percentage' ? '100' : undefined}
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                placeholder={discountType === 'percentage' ? '20' : '250'}
                className="mt-1.5 w-full rounded-md border border-border-strong bg-background px-3.5 py-2.5 text-base text-text tabular-nums focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="coupon-expiry"
                className="block text-sm font-medium text-text"
              >
                Expiry date (IST)
              </label>
              <input
                id="coupon-expiry"
                type="date"
                required
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-border-strong bg-background px-3.5 py-2.5 text-base text-text tabular-nums focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="coupon-min-order"
                className="block text-sm font-medium text-text"
              >
                Minimum order / spend (₹)
              </label>
              <input
                id="coupon-min-order"
                type="number"
                min="0"
                step="any"
                value={minOrderValue}
                onChange={(e) => setMinOrderValue(e.target.value)}
                placeholder="0"
                className="mt-1.5 w-full rounded-md border border-border-strong bg-background px-3.5 py-2.5 text-base text-text tabular-nums focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="coupon-max-discount"
                className="block text-sm font-medium text-text"
              >
                Maximum discount cap (₹){' '}
                <span className="text-text-muted">(optional)</span>
              </label>
              <input
                id="coupon-max-discount"
                type="number"
                min="0"
                step="any"
                value={maxDiscount}
                onChange={(e) => setMaxDiscount(e.target.value)}
                placeholder="e.g., 150"
                className="mt-1.5 w-full rounded-md border border-border-strong bg-background px-3.5 py-2.5 text-base text-text tabular-nums focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-md border border-border bg-background px-4 py-3 text-sm font-medium text-text">
            <input
              type="checkbox"
              checked={isUsed}
              onChange={(e) => setIsUsed(e.target.checked)}
              className="h-4 w-4 accent-[var(--brand-primary)]"
            />
            <span>Mark this coupon as already used / redeemed</span>
          </label>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-pill border border-border-strong bg-background px-5 py-2.5 text-sm font-medium text-text transition-colors hover:border-accent"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-pill bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover disabled:opacity-60"
            >
              {isSubmitting
                ? isEditing
                  ? 'Saving changes...'
                  : 'Saving to vault...'
                : isEditing
                  ? 'Save changes'
                  : 'Save coupon'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
