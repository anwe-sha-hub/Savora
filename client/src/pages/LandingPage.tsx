import { FeatureHighlights } from '../components/FeatureHighlights'
import { FeaturedCouponsCarousel } from '../components/FeaturedCouponsCarousel'
import { FinalCta } from '../components/FinalCta'
import { Hero } from '../components/Hero'
import { HowItWorks } from '../components/HowItWorks'

export function LandingPage() {
  return (
    <>
      <Hero />
      <FeaturedCouponsCarousel />
      <HowItWorks />
      <FeatureHighlights />
      <FinalCta />
    </>
  )
}
