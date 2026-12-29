export interface NavLinkItem {
  label: string
  href: string
}

export interface WorkflowStep {
  number: string
  title: string
  eyebrow: string
  description: string
  detail: string
  key: 'save' | 'organize' | 'redeem'
}

export interface FeatureHighlight {
  id: string
  eyebrow: string
  title: string
  description: string
  metricValue: string
  metricLabel: string
  featured?: boolean
}

export const NAV_LINKS: NavLinkItem[] = [
  { label: 'Sample Offers', href: '/#featured-coupons' },
  { label: 'How It Works', href: '/#how-it-works' },
  { label: 'Highlights', href: '/#highlights' },
]

export const HOW_IT_WORKS_STEPS: WorkflowStep[] = [
  {
    number: '01',
    key: 'save',
    eyebrow: 'Capture cleanly',
    title: 'Save',
    description:
      'Store Swiggy, Blinkit, Myntra, Google Pay, PhonePe, HDFC Bank, and Amazon India codes in your private vault instead of losing them across SMS, WhatsApp, and emails.',
    detail: 'Platform, category, code, ₹ minimum, cap, and IST expiry saved together.',
  },
  {
    number: '02',
    key: 'organize',
    eyebrow: 'Filter by category',
    title: 'Organize',
    description:
      'Group personal coupons across Food, Groceries, Fashion, Electronics, Beauty, Travel, Lifestyle, and Payments & Banking with clear active, expired, and used badges.',
    detail: 'Zero noisy public deal spam—only the offers in your own vault.',
  },
  {
    number: '03',
    key: 'redeem',
    eyebrow: 'Checkout ready',
    title: 'Redeem',
    description:
      'Copy a code cleanly at checkout without marking it used prematurely—then flip its status to redeemed in one tap only once your order succeeds.',
    detail: 'Your coupon stays safely saved until you mark it redeemed.',
  },
]

export const FEATURE_HIGHLIGHTS: FeatureHighlight[] = [
  {
    id: 'expiry-clarity',
    eyebrow: 'IST expiry awareness',
    title: 'Expiring offers surface before checkout passes.',
    description:
      'Validity is calculated in Asia/Kolkata (IST) and formatted clearly as DD MMM YYYY so Zomato, Zepto, or Flipkart codes never quietly lapse.',
    metricValue: '02 days',
    metricLabel: 'Remaining validity shown in IST on every ticket',
    featured: true,
  },
  {
    id: 'terms-at-a-glance',
    eyebrow: 'INR & cap precision',
    title: 'Minimum spend and ₹ caps aligned for quick scans.',
    description:
      'Percentage offers (like 20% OFF) and flat savings (like ₹250 OFF) sit beside exact minimum order values and max discount caps in tabular numerals.',
    metricValue: '20% / ₹120',
    metricLabel: 'Discount & ₹ cap paired cleanly on each coupon',
  },
  {
    id: 'private-vault',
    eyebrow: 'Private MongoDB vault',
    title: 'Your personal coupons, isolated behind your account.',
    description:
      'Every coupon you save, edit, or mark used is persisted to your authenticated Savora account—completely private and never mixed with public feeds.',
    metricValue: 'Private',
    metricLabel: 'User-scoped vault backed by JWT authentication',
  },
  {
    id: 'tactile-redemption',
    eyebrow: 'Safe copy flow',
    title: 'Copy codes freely without losing them after checkout.',
    description:
      'Copying a code shows instant "Copied!" confirmation while leaving your coupon active in the vault—you decide when to mark it as used.',
    metricValue: 'Copied!',
    metricLabel: 'Clipboard copy never auto-marks a coupon used',
  },
]
