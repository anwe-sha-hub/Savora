export const COUPON_CATEGORIES = [
  'Food',
  'Groceries',
  'Fashion',
  'Electronics',
  'Beauty',
  'Travel',
  'Lifestyle',
  'Payments & Banking',
] as const

export type CouponCategory = (typeof COUPON_CATEGORIES)[number]

export interface PlatformGroup {
  id: 'shopping' | 'payments' | 'banking'
  label: string
  defaultCategory: CouponCategory
  platforms: readonly string[]
}

export const PLATFORM_GROUPS: readonly PlatformGroup[] = [
  {
    id: 'shopping',
    label: 'Shopping',
    defaultCategory: 'Lifestyle',
    platforms: [
      'Amazon India',
      'Flipkart',
      'Myntra',
      'Ajio',
      'Nykaa',
      'Swiggy',
      'Zomato',
      'Blinkit',
      'Zepto',
      'BigBasket',
      'Meesho',
    ],
  },
  {
    id: 'payments',
    label: 'Payment apps & wallets',
    defaultCategory: 'Payments & Banking',
    platforms: [
      'Google Pay',
      'PhonePe',
      'Paytm',
      'CRED',
      'Amazon Pay',
      'BHIM',
      'MobiKwik',
      'Freecharge',
    ],
  },
  {
    id: 'banking',
    label: 'Banks & cards',
    defaultCategory: 'Payments & Banking',
    platforms: [
      'HDFC Bank',
      'ICICI Bank',
      'SBI',
      'Axis Bank',
      'Kotak',
      'IDFC FIRST Bank',
      'OneCard',
    ],
  },
] as const

export const INDIAN_PLATFORMS: readonly string[] = PLATFORM_GROUPS.flatMap(
  (group) => group.platforms,
)

export const PLATFORM_DEFAULT_CATEGORY: Record<string, CouponCategory> = {
  'Amazon India': 'Electronics',
  Flipkart: 'Electronics',
  Myntra: 'Fashion',
  Ajio: 'Fashion',
  Meesho: 'Fashion',
  Nykaa: 'Beauty',
  Swiggy: 'Food',
  Zomato: 'Food',
  Blinkit: 'Groceries',
  Zepto: 'Groceries',
  BigBasket: 'Groceries',
  'Google Pay': 'Payments & Banking',
  PhonePe: 'Payments & Banking',
  Paytm: 'Payments & Banking',
  CRED: 'Payments & Banking',
  'Amazon Pay': 'Payments & Banking',
  BHIM: 'Payments & Banking',
  MobiKwik: 'Payments & Banking',
  Freecharge: 'Payments & Banking',
  'HDFC Bank': 'Payments & Banking',
  'ICICI Bank': 'Payments & Banking',
  SBI: 'Payments & Banking',
  'Axis Bank': 'Payments & Banking',
  Kotak: 'Payments & Banking',
  'IDFC FIRST Bank': 'Payments & Banking',
  OneCard: 'Payments & Banking',
}

export type DiscountType = 'percentage' | 'flat'

export type CouponStatus = 'active' | 'expired' | 'used'

export interface CouponRecord {
  _id: string
  title: string
  code?: string
  platform: string
  category?: CouponCategory
  discountType: DiscountType
  discountValue: number
  expiryDate: string
  minOrderValue: number
  maxDiscount?: number
  isUsed: boolean
  userId: string
  createdAt: string
  updatedAt: string
}

export interface CouponPayload {
  title: string
  code?: string
  platform: string
  category: CouponCategory
  discountType: DiscountType
  discountValue: number
  expiryDate: string
  minOrderValue: number
  maxDiscount?: number | null
  isUsed?: boolean
}

export interface UserProfile {
  id: string
  name: string
  email: string
}
