import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'
import Checkout from '@/components/ld/Checkout'
import { person } from '@/lib/ld/session'
import { dates, options } from '@/lib/ld/payment'
export const metadata = { title: 'Teslimat ve ödeme', robots: { index: false } }
export const dynamic = 'force-dynamic'
export default async function Page() {
  const context = await Promise.all([person(), dates()]).catch(() => null)
  return (
    <>
      <SiteHeader />
      <main className="bg-ld-cream text-ld-petrol-dark">
        <div className="mx-auto max-w-6xl px-3 pb-24 pt-4">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h1 className="font-serif text-xl font-semibold sm:text-2xl">Siparişini tamamla</h1>
            <a className="text-xs font-bold underline" href="/paketler">
              + Paket ekle
            </a>
          </div>
          {context ? (
            <Checkout profile={context[0]?.profile || null} calendar={context[1]} options={options()} />
          ) : (
            <p>Takvim veya profil bilgileri alınamadı. Lütfen tekrar dene.</p>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
