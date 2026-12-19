import Cart from '@/components/ld/Cart'
import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'
export const metadata = { title: 'Sepetim', robots: { index: false, follow: false } }
export default function Page() {
  return (
    <>
      <SiteHeader />
      <main className="min-h-[65vh] bg-ld-cream px-4 py-10 text-ld-petrol-dark">
        <div className="mx-auto max-w-6xl">
          <Cart />
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
