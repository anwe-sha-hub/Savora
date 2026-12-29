import type { CouponRecord, CouponStatus, DiscountType } from '../types/coupon'

const IST_TIMEZONE = 'Asia/Kolkata'

const inrNumberFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
})

const istDisplayDateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: IST_TIMEZONE,
})

const istIsoDateFormatter = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: IST_TIMEZONE,
})

export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0'
  return `₹${inrNumberFormatter.format(amount)}`
}

export function formatDiscountLabel(
  discountType: DiscountType,
  discountValue: number,
): string {
  if (discountType === 'percentage') {
    return `${inrNumberFormatter.format(discountValue)}% OFF`
  }
  return `${formatINR(discountValue)} OFF`
}

export function formatDateIST(dateInput: string | Date): string {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput)
  if (Number.isNaN(date.getTime())) return 'Invalid date'
  return istDisplayDateFormatter.format(date)
}

export function toISTDateInputValue(dateInput: string | Date): string {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput)
  if (Number.isNaN(date.getTime())) return ''
  return istIsoDateFormatter.format(date)
}

export function istDateStringToEndOfDayIso(dateStr: string): string {
  return `${dateStr}T23:59:59.999+05:30`
}

function parseISOCalendarDay(ymd: string): number {
  const [y, m, d] = ymd.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

export function getDaysRemainingIST(
  expiryDateInput: string | Date,
  referenceDate: Date = new Date(),
): number {
  const expiryYmd = toISTDateInputValue(expiryDateInput)
  const todayYmd = toISTDateInputValue(referenceDate)
  if (!expiryYmd || !todayYmd) return 0
  const msPerDay = 24 * 60 * 60 * 1000
  return Math.round(
    (parseISOCalendarDay(expiryYmd) - parseISOCalendarDay(todayYmd)) / msPerDay,
  )
}

export function getCouponStatus(
  coupon: Pick<CouponRecord, 'isUsed' | 'expiryDate'>,
): CouponStatus {
  if (coupon.isUsed) return 'used'
  return getDaysRemainingIST(coupon.expiryDate) < 0 ? 'expired' : 'active'
}

export function formatValidityLabel(
  expiryDateInput: string | Date,
  isUsed = false,
): {
  label: string
  daysRemaining: number
  isUrgent: boolean
  isExpired: boolean
} {
  const daysRemaining = getDaysRemainingIST(expiryDateInput)
  const isExpired = daysRemaining < 0

  if (isUsed) {
    return {
      label: isExpired
        ? `Expired on ${formatDateIST(expiryDateInput)}`
        : `Valid till ${formatDateIST(expiryDateInput)}`,
      daysRemaining,
      isUrgent: false,
      isExpired,
    }
  }

  if (daysRemaining < 0) {
    const overdue = Math.abs(daysRemaining)
    return {
      label:
        overdue === 1 ? 'Expired 1 day ago' : `Expired ${overdue} days ago`,
      daysRemaining,
      isUrgent: false,
      isExpired: true,
    }
  }

  if (daysRemaining === 0) {
    return {
      label: 'Expires today',
      daysRemaining: 0,
      isUrgent: true,
      isExpired: false,
    }
  }

  if (daysRemaining === 1) {
    return {
      label: 'Expires in 1 day',
      daysRemaining: 1,
      isUrgent: true,
      isExpired: false,
    }
  }

  return {
    label: `Expires in ${daysRemaining} days`,
    daysRemaining,
    isUrgent: daysRemaining <= 3,
    isExpired: false,
  }
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text) return false
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Fall back to execCommand below.
  }

  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const copied = document.execCommand('copy')
    document.body.removeChild(textarea)
    return copied
  } catch {
    return false
  }
}
