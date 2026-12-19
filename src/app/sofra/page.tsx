import Story from './Story'
import './sofra.css'
import { getList } from '@/lib/ld/catalog'
export const metadata = {
  title: 'Leziz Diyet · Sofra',
  robots: { index: false },
}
import Journal from '@/components/ld/Journal'
import { Social, Faq } from '@/components/ld/Social'
import Suppliers from '@/components/ld/Suppliers'

import SiteHeader from '@/components/SiteHeader'
import PackageShowcase from '@/components/PackageShowcase'
import CleanEatingBand from '@/components/CleanEatingBand'
import SiteFooter from '@/components/SiteFooter'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const { list: packages, issue } = await getList()
  return (
    <div className="sofra flex min-h-screen flex-col bg-white">
      <SiteHeader />

      <main className="flex-1">
        <Story />
        <div id="programlar" className="scroll-mt-28" />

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
