import { content } from '@/lib/ld/content'
import Journal from '@/components/ld/Journal'
import { Social, Faq } from '@/components/ld/Social'

import type { HeroSlideItem } from '@/components/HomeHero'
import { getList } from '@/lib/ld/catalog'
import Suppliers from '@/components/ld/Suppliers'

import SiteHeader from '@/components/SiteHeader'
import HomeHero from '@/components/HomeHero'
import PackageShowcase from '@/components/PackageShowcase'
import CleanEatingBand from '@/components/CleanEatingBand'
import SiteFooter from '@/components/SiteFooter'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const { list: packages, issue } = await getList()
  const sliders = await content('hero', false, packages)
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader />

      <main className="flex-1">
        <HomeHero slides={sliders as HeroSlideItem[]} />

        <PackageShowcase packages={packages} issue={issue} />

        <CleanEatingBand />

        <Journal home />
        <Social />
        <Faq />
        <Suppliers />
      </main>

      <SiteFooter />
    </div>
  )
}
