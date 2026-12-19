import Journal from '@/components/ld/Journal'
import { Social, Faq } from '@/components/ld/Social'
import { highlights } from '@/lib/ld/editorial'
import type { HeroSlideItem } from '@/components/HomeHero'
import { getList, catalogDb } from '@/lib/ld/catalog'
import Suppliers from '@/components/ld/Suppliers'

import SiteHeader from '@/components/SiteHeader'
import HomeHero from '@/components/HomeHero'
import PackageShowcase from '@/components/PackageShowcase'
import CleanEatingBand from '@/components/CleanEatingBand'
import SiteFooter from '@/components/SiteFooter'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  let sliders: HeroSlideItem[] = []
  const { list: packages, issue } = await getList()
  try {
    const supabase = catalogDb()
    const sliderRes = await supabase
      .from('sliders')
      .select('*')
      .eq('is_active', true)
      .order('sort_order')
    sliders = sliderRes.data || []
  } catch {
    console.warn('[LD] Ek anasayfa içerikleri okunamadı.')
  }
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader />

      <main className="flex-1">
        <HomeHero slides={[...highlights(packages), ...sliders]} />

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
