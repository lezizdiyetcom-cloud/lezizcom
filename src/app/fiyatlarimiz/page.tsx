import PriceList from '@/components/ld/Prices'
import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'
import { products } from '@/lib/ld/catalog'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Paket fiyatları' }
export default async function Prices() {
  const list = await products()
  return (
    <>
      <SiteHeader />
      <main className="bg-ld-cream py-12 text-ld-petrol-dark">
        <div className="mx-auto max-w-4xl px-4">
          <h1 className="font-serif text-4xl font-semibold">Paket fiyatları</h1>
          <p className="mt-3 mb-8 leading-7">
            Fiyatlar bir paket içindir. Teslimat ve kişisel tercihler paket sayfasında hesaplanır.
          </p>
          <PriceList list={list} />
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
