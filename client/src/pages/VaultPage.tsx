import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Plus, RefreshCw, Search, Ticket } from 'lucide-react'
import { CouponDetailsModal } from '../components/vault/CouponDetailsModal'
import { CouponFormModal } from '../components/vault/CouponFormModal'
import { CouponTicketCard } from '../components/vault/CouponTicketCard'
import { DeleteCouponModal } from '../components/vault/DeleteCouponModal'
import { useAuth } from '../context/auth-context'
import {
  ApiError,
  createCouponApi,
  deleteCouponApi,
  fetchCouponsApi,
  updateCouponApi,
} from '../lib/api'
import {
  COUPON_CATEGORIES,
  type CouponCategory,
  type CouponPayload,
  type CouponRecord,
  type CouponStatus,
} from '../types/coupon'
import { getCouponStatus, getDaysRemainingIST } from '../utils/formatters'

type StatusFilter = 'all' | CouponStatus
type CategoryFilter = 'all' | CouponCategory

export function VaultPage() {
  const { user, logout } = useAuth()

  const [coupons, setCoupons] = useState<CouponRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingCoupon, setEditingCoupon] = useState<CouponRecord | null>(null)
  const [formSubmitting, setFormSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const [detailsCoupon, setDetailsCoupon] = useState<CouponRecord | null>(null)
  const [deletingCoupon, setDeletingCoupon] = useState<CouponRecord | null>(
    null,
  )
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const bannerTimerRef = useRef<number | null>(null)

  const showBanner = useCallback((message: string) => {
    setStatusMessage(message)
    if (bannerTimerRef.current !== null) {
      window.clearTimeout(bannerTimerRef.current)
    }
    bannerTimerRef.current = window.setTimeout(() => {
      setStatusMessage(null)
    }, 3500)
  }, [])

  useEffect(() => {
    return () => {
      if (bannerTimerRef.current !== null) {
        window.clearTimeout(bannerTimerRef.current)
      }
    }
  }, [])

  const handleAuthFailure = useCallback(
    (error: unknown): boolean => {
      if (error instanceof ApiError && error.status === 401) {
        logout()
        return true
      }
      return false
    },
    [logout],
  )

  const loadCoupons = useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    try {
      const items = await fetchCouponsApi()
      setCoupons(items)
    } catch (error) {
      if (handleAuthFailure(error)) return
      setLoadError(
        error instanceof Error
          ? error.message
          : 'Failed to load your coupons.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [handleAuthFailure])

  useEffect(() => {
    let cancelled = false

    fetchCouponsApi()
      .then((items) => {
        if (!cancelled) {
          setCoupons(items)
          setLoadError(null)
        }
      })
      .catch((error) => {
        if (cancelled) return
        if (handleAuthFailure(error)) return
        setLoadError(
          error instanceof Error
            ? error.message
            : 'Failed to load your coupons.',
        )
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [handleAuthFailure])

  const counts = useMemo(() => {
    let active = 0
    let expired = 0
    let used = 0
    let expiringSoon = 0

    for (const coupon of coupons) {
      const status = getCouponStatus(coupon)
      if (status === 'used') {
        used += 1
      } else if (status === 'expired') {
        expired += 1
      } else {
        active += 1
        if (getDaysRemainingIST(coupon.expiryDate) <= 3) {
          expiringSoon += 1
        }
      }
    }

    return {
      all: coupons.length,
      active,
      expired,
      used,
      expiringSoon,
    }
  }, [coupons])

  const filteredCoupons = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const statusPriority: Record<CouponStatus, number> = {
      active: 0,
      expired: 1,
      used: 2,
    }

    return coupons
      .filter((coupon) => {
        const status = getCouponStatus(coupon)
        if (statusFilter !== 'all' && status !== statusFilter) return false
        const cat = coupon.category || 'Lifestyle'
        if (categoryFilter !== 'all' && cat !== categoryFilter) return false
        if (!query) return true
        return (
          coupon.title.toLowerCase().includes(query) ||
          coupon.platform.toLowerCase().includes(query) ||
          (coupon.code || '').toLowerCase().includes(query) ||
          cat.toLowerCase().includes(query)
        )
      })
      .sort((a, b) => {
        const sa = getCouponStatus(a)
        const sb = getCouponStatus(b)
        if (statusPriority[sa] !== statusPriority[sb]) {
          return statusPriority[sa] - statusPriority[sb]
        }
        return (
          new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime()
        )
      })
  }, [coupons, statusFilter, categoryFilter, searchQuery])

  const openCreateModal = () => {
    setEditingCoupon(null)
    setFormError(null)
    setIsFormOpen(true)
  }

  const openEditModal = (coupon: CouponRecord) => {
    setEditingCoupon(coupon)
    setFormError(null)
    setIsFormOpen(true)
  }

  const handleSaveCoupon = async (payload: CouponPayload) => {
    setFormSubmitting(true)
    setFormError(null)
    try {
      if (editingCoupon) {
        const updated = await updateCouponApi(editingCoupon._id, payload)
        setCoupons((prev) =>
          prev.map((item) => (item._id === updated._id ? updated : item)),
        )
        setDetailsCoupon((prev) =>
          prev && prev._id === updated._id ? updated : prev,
        )
        setIsFormOpen(false)
        setEditingCoupon(null)
        showBanner(`Updated "${updated.title}".`)
      } else {
        const created = await createCouponApi(payload)
        setCoupons((prev) => [created, ...prev])
        setIsFormOpen(false)
        showBanner(`Saved "${created.title}" to your vault.`)
      }
    } catch (error) {
      if (handleAuthFailure(error)) return
      setFormError(
        error instanceof Error
          ? error.message
          : 'Could not save coupon changes.',
      )
    } finally {
      setFormSubmitting(false)
    }
  }

  const handleToggleUsed = async (coupon: CouponRecord) => {
    setTogglingId(coupon._id)
    try {
      const updated = await updateCouponApi(coupon._id, {
        isUsed: !coupon.isUsed,
      })
      setCoupons((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item)),
      )
      setDetailsCoupon((prev) =>
        prev && prev._id === updated._id ? updated : prev,
      )
      showBanner(
        updated.isUsed
          ? `Marked "${updated.title}" as used.`
          : `Restored "${updated.title}" to active.`,
      )
    } catch (error) {
      if (handleAuthFailure(error)) return
      showBanner(
        error instanceof Error
          ? error.message
          : 'Unable to update coupon status.',
      )
    } finally {
      setTogglingId(null)
    }
  }

  const handleConfirmDelete = async (coupon: CouponRecord) => {
    setIsDeleting(true)
    setDeleteError(null)
    try {
      await deleteCouponApi(coupon._id)
      setCoupons((prev) => prev.filter((item) => item._id !== coupon._id))
      setDetailsCoupon((prev) =>
        prev && prev._id === coupon._id ? null : prev,
      )
      setDeletingCoupon(null)
      showBanner(`Deleted "${coupon.title}".`)
    } catch (error) {
      if (handleAuthFailure(error)) return
      setDeleteError(
        error instanceof Error ? error.message : 'Could not delete coupon.',
      )
    } finally {
      setIsDeleting(false)
    }
  }

  const firstName = user?.name?.trim().split(/\s+/)[0] || 'Your'

  return (
    <section className="savora-texture-cream min-h-[calc(100dvh-73px)] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Vault Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-border pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.09em] text-accent-text uppercase">
              Personal Coupon Vault · INR (₹) · IST
            </p>
            <h1 className="mt-2.5 text-[clamp(2.25rem,4.4vw,3.4rem)] leading-[1.08] text-text">
              {firstName}&rsquo;s{' '}
              <span className="italic text-headline-accent">saved offers.</span>
            </h1>
            <p className="mt-2.5 max-w-[54ch] text-base text-text-muted">
              Private to {user?.email}. Copy a promo code anytime without
              losing it—mark coupons used only after checkout succeeds.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void loadCoupons()}
              disabled={isLoading}
              aria-label="Refresh saved coupons"
              className="inline-flex items-center gap-2 rounded-pill border border-border-strong bg-surface px-4 py-2.5 text-sm font-medium text-text transition-colors hover:border-accent disabled:opacity-60"
            >
              <RefreshCw
                size={15}
                aria-hidden="true"
                className={isLoading ? 'animate-spin' : ''}
              />
              Refresh
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-pill bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover"
            >
              <Plus size={16} aria-hidden="true" />
              Save New Coupon
            </button>
          </div>
        </div>

        {/* Summary Strip */}
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-lg border border-border bg-surface p-5 shadow-sm">
            <p className="text-xs font-semibold tracking-[0.08em] text-text-muted uppercase">
              Active
            </p>
            <p className="mt-1.5 font-display text-3xl text-primary-text tabular-nums">
              {counts.active}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-surface p-5 shadow-sm">
            <p className="text-xs font-semibold tracking-[0.08em] text-text-muted uppercase">
              Expiring (&le;3d)
            </p>
            <p className="mt-1.5 font-display text-3xl text-accent-text tabular-nums">
              {counts.expiringSoon}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-surface p-5 shadow-sm">
            <p className="text-xs font-semibold tracking-[0.08em] text-text-muted uppercase">
              Used
            </p>
            <p className="mt-1.5 font-display text-3xl text-text tabular-nums">
              {counts.used}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-surface p-5 shadow-sm">
            <p className="text-xs font-semibold tracking-[0.08em] text-text-muted uppercase">
              Expired
            </p>
            <p className="mt-1.5 font-display text-3xl text-text-muted tabular-nums">
              {counts.expired}
            </p>
          </div>
        </div>

        {/* Success / Action Feedback Banner */}
        {statusMessage && (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 rounded-md border border-border-strong bg-surface-muted px-4 py-3 text-sm font-medium text-primary-text shadow-sm"
          >
            {statusMessage}
          </div>
        )}

        {/* Search + Status + Category Controls */}
        <div className="mt-8 space-y-4 rounded-xl border border-border bg-surface p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            {/* Status tabs */}
            <div
              role="group"
              aria-label="Filter coupons by status"
              className="flex flex-wrap items-center gap-2"
            >
              {(
                [
                  { id: 'all', label: `All (${counts.all})` },
                  { id: 'active', label: `Active (${counts.active})` },
                  { id: 'used', label: `Used (${counts.used})` },
                  { id: 'expired', label: `Expired (${counts.expired})` },
                ] as const
              ).map((tab) => {
                const selected = statusFilter === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setStatusFilter(tab.id)}
                    className={[
                      'rounded-pill px-3.5 py-1.5 text-xs font-semibold tracking-[0.04em] transition-colors tabular-nums',
                      selected
                        ? 'bg-primary text-primary-foreground'
                        : 'border border-border bg-background text-text-muted hover:border-border-strong hover:text-text',
                    ].join(' ')}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>

            {/* Search input */}
            <div className="relative w-full lg:w-72">
              <Search
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-text-muted"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search coupons by platform, title, or code"
                placeholder="Search Swiggy, Google Pay, HDFC..."
                className="w-full rounded-pill border border-border-strong bg-background py-2 pr-4 pl-10 text-sm text-text placeholder:text-text-muted/75 focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          {/* Category filter pills */}
          <div
            role="group"
            aria-label="Filter coupons by Indian shopping category"
            className="flex flex-wrap items-center gap-2 border-t border-border pt-4"
          >
            <button
              type="button"
              aria-pressed={categoryFilter === 'all'}
              onClick={() => setCategoryFilter('all')}
              className={[
                'rounded-pill px-3 py-1 text-xs font-medium transition-colors',
                categoryFilter === 'all'
                  ? 'bg-accent text-accent-foreground'
                  : 'border border-border bg-background text-text-muted hover:border-border-strong hover:text-text',
              ].join(' ')}
            >
              All Categories
            </button>
            {COUPON_CATEGORIES.map((category) => {
              const selected = categoryFilter === category
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setCategoryFilter(category)}
                  className={[
                    'rounded-pill px-3 py-1 text-xs font-medium transition-colors',
                    selected
                      ? 'bg-accent text-accent-foreground'
                      : 'border border-border bg-background text-text-muted hover:border-border-strong hover:text-text',
                  ].join(' ')}
                >
                  {category}
                </button>
              )
            })}
          </div>
        </div>

        {/* Main Vault Body: Loading / Error / Empty / Filtered Results */}
        <div className="mt-8">
          {isLoading ? (
            <div
              aria-label="Loading coupons"
              className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-64 animate-pulse rounded-lg border border-border bg-surface p-6 motion-reduce:animate-none"
                >
                  <div className="h-5 w-28 rounded-pill bg-surface-muted" />
                  <div className="mt-6 h-9 w-36 rounded-md bg-surface-muted" />
                  <div className="mt-3 h-5 w-3/4 rounded-md bg-surface-muted" />
                  <div className="mt-8 h-9 w-32 rounded-md bg-surface-muted" />
                </div>
              ))}
            </div>
          ) : loadError ? (
            <div
              role="alert"
              className="rounded-xl border border-accent bg-coral-tint p-8 text-center"
            >
              <p className="font-display text-2xl text-text">
                Could not load your coupon vault
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-accent-text">
                {loadError}
              </p>
              <button
                type="button"
                onClick={() => void loadCoupons()}
                className="mt-5 inline-flex items-center gap-2 rounded-pill bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
              >
                <RefreshCw size={15} aria-hidden="true" />
                Try again
              </button>
            </div>
          ) : coupons.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border-strong bg-surface p-10 text-center sm:p-14">
              <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full border border-border bg-background text-primary-text">
                <Ticket size={22} aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-3xl text-text">
                Your Savora vault is waiting.
              </h2>
              <p className="mx-auto mt-2.5 max-w-lg text-base text-text-muted">
                Save your first coupon from Swiggy, Blinkit, Amazon India,
                Myntra, Google Pay, PhonePe, Paytm, HDFC Bank, or any custom
                merchant. Every offer stays stored privately under your account.
              </p>
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-7 inline-flex items-center gap-2 rounded-pill bg-primary px-6 py-3 text-base font-medium text-primary-foreground shadow-sm hover:bg-primary-hover"
              >
                <Plus size={18} aria-hidden="true" />
                Save your first coupon
              </button>
            </div>
          ) : filteredCoupons.length === 0 ? (
            <div className="rounded-xl border border-border bg-surface p-10 text-center">
              <h2 className="text-2xl text-text">
                No coupons match those filters.
              </h2>
              <p className="mt-2 text-sm text-text-muted">
                Try clearing the search query or switching back to All
                Categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all')
                  setCategoryFilter('all')
                  setSearchQuery('')
                }}
                className="mt-5 inline-flex items-center justify-center rounded-pill border border-border-strong bg-background px-5 py-2 text-sm font-medium text-text hover:border-accent"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredCoupons.map((coupon) => (
                <CouponTicketCard
                  key={coupon._id}
                  coupon={coupon}
                  isTogglingUsed={togglingId === coupon._id}
                  onViewDetails={(item) => setDetailsCoupon(item)}
                  onEdit={openEditModal}
                  onDelete={(item) => {
                    setDeleteError(null)
                    setDeletingCoupon(item)
                  }}
                  onToggleUsed={(item) => void handleToggleUsed(item)}
                  onCopied={(item) =>
                    showBanner(
                      `Copied "${item.code}" (${item.platform}). Still saved as ${getCouponStatus(item)}.`,
                    )
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit Coupon Modal */}
      {isFormOpen && (
        <CouponFormModal
          key={editingCoupon?._id || 'new'}
          initialCoupon={editingCoupon}
          isSubmitting={formSubmitting}
          serverError={formError}
          onClose={() => {
            if (!formSubmitting) {
              setIsFormOpen(false)
              setEditingCoupon(null)
            }
          }}
          onSubmit={handleSaveCoupon}
        />
      )}

      {/* View Coupon Details Modal */}
      {detailsCoupon && (
        <CouponDetailsModal
          key={detailsCoupon._id}
          coupon={detailsCoupon}
          isTogglingUsed={togglingId === detailsCoupon._id}
          onClose={() => setDetailsCoupon(null)}
          onEdit={openEditModal}
          onDelete={(item) => {
            setDeleteError(null)
            setDeletingCoupon(item)
          }}
          onToggleUsed={(item) => void handleToggleUsed(item)}
        />
      )}

      {/* Confirm Coupon Deletion Modal */}
      <DeleteCouponModal
        coupon={deletingCoupon}
        isDeleting={isDeleting}
        error={deleteError}
        onCancel={() => {
          if (!isDeleting) {
            setDeletingCoupon(null)
            setDeleteError(null)
          }
        }}
        onConfirm={handleConfirmDelete}
      />
    </section>
  )
}
