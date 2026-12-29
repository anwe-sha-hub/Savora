import type { CouponCategory, DiscountType } from '../types/coupon'
import { formatDateIST } from '../utils/formatters'

export interface SampleCoupon {
  id: string
  title: string
  code: string
  platform: string
  category: CouponCategory
  discountType: DiscountType
  discountValue: number
  discountLabel: string
  minOrderLabel: string
  capLabel: string
  expiryLabel: string
  expiryDateLabel: string
  daysLeft: number
  status: 'active' | 'expiring'
  tone: 'cream' | 'forest' | 'coral'
  description: string
}

function sampleExpiryFromDays(daysFromNow: number): string {
  const date = new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000)
  return formatDateIST(date)
}

/**
 * Sample demonstration coupons using realistic Indian shopping scenarios.
 * Displayed strictly as sample data for previewing Savora's vault format.
 */
export const SAMPLE_COUPONS: SampleCoupon[] = [
  {
    id: 'sample-swiggy-dinner',
    title: 'Weekend Dinner Saver',
    code: 'SAMPLE20',
    platform: 'Swiggy',
    category: 'Food',
    discountType: 'percentage',
    discountValue: 20,
    discountLabel: '20% OFF',
    minOrderLabel: 'Min order ₹399',
    capLabel: 'Max discount ₹120',
    expiryLabel: 'Expires in 2 days',
    expiryDateLabel: sampleExpiryFromDays(2),
    daysLeft: 2,
    status: 'expiring',
    tone: 'cream',
    description:
      'Sample offer card showing percentage discount, ₹399 order floor, and ₹120 cap.',
  },
  {
    id: 'sample-blinkit-groceries',
    title: 'Daily Pantry Basket',
    code: 'DEMO150',
    platform: 'Blinkit',
    category: 'Groceries',
    discountType: 'flat',
    discountValue: 150,
    discountLabel: '₹150 OFF',
    minOrderLabel: 'Min order ₹999',
    capLabel: 'Flat ₹150 off',
    expiryLabel: 'Expires in 5 days',
    expiryDateLabel: sampleExpiryFromDays(5),
    daysLeft: 5,
    status: 'active',
    tone: 'forest',
    description:
      'Sample offer card for quick-commerce kitchen staples, fresh produce, and dairy.',
  },
  {
    id: 'sample-myntra-ethnic',
    title: 'Festive Wardrobe Edit',
    code: 'SAMPLE25',
    platform: 'Myntra',
    category: 'Fashion',
    discountType: 'percentage',
    discountValue: 25,
    discountLabel: '25% OFF',
    minOrderLabel: 'Min order ₹1,999',
    capLabel: 'Max discount ₹600',
    expiryLabel: 'Expires in 8 days',
    expiryDateLabel: sampleExpiryFromDays(8),
    daysLeft: 8,
    status: 'active',
    tone: 'coral',
    description:
      'Sample offer card for seasonal apparel, ethnic wear, and footwear orders.',
  },
  {
    id: 'sample-gpay-upi',
    title: 'UPI & Card Cashback Reward',
    code: 'SAMPLE100',
    platform: 'Google Pay',
    category: 'Payments & Banking',
    discountType: 'flat',
    discountValue: 100,
    discountLabel: '₹100 OFF',
    minOrderLabel: 'Min spend ₹500',
    capLabel: 'Flat ₹100 reward',
    expiryLabel: 'Expires in 3 days',
    expiryDateLabel: sampleExpiryFromDays(3),
    daysLeft: 3,
    status: 'expiring',
    tone: 'cream',
    description:
      'Sample offer card for UPI wallet rewards, scratch coupons, and bank-linked checkout perks.',
  },
  {
    id: 'sample-mmt-getaway',
    title: 'Weekend Rail & Hotel Pass',
    code: 'SAMPLE500',
    platform: 'MakeMyTrip',
    category: 'Travel',
    discountType: 'flat',
    discountValue: 500,
    discountLabel: '₹500 OFF',
    minOrderLabel: 'Min booking ₹4,500',
    capLabel: 'Flat ₹500 off',
    expiryLabel: 'Expires in 12 days',
    expiryDateLabel: sampleExpiryFromDays(12),
    daysLeft: 12,
    status: 'active',
    tone: 'forest',
    description:
      'Sample offer card for domestic weekend hotel bookings across India.',
  },
]
