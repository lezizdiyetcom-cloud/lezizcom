import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'
import Configure from '@/components/ld/Configure'
import { loadCatalog, profileRegion, products } from '@/lib/ld/catalog'
import { offered } from '@/lib/ld/engine'
export const dynamic = 'force-dynamic'
type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ duzenle?: string; gun?: string; menu?: string }>
}
export async function generateMetadata({ params }: Props) {
  const [p] = await products([(await params).slug])
  return p
    ? {
        title: p.title,
        description: p.short_description,
        alternates: { canonical: '/paketler/' + p.slug },
      }
    : {}
}
export default async function Detail({ params, searchParams }: Props) {
  const { slug } = await params
  const { duzenle, gun, menu } = await searchParams
  const c = await loadCatalog([slug])
  const p = c.products[0]
  if (!p) notFound()
  const profile = await profileRegion(c)
  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-ld-cream pb-16 text-ld-petrol-dark">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="flex items-center justify-between gap-2 py-6 sm:py-8">
            <Link
              href="/paketler"
              className="inline-flex items-center gap-2 text-sm font-semibold hover:underline"
            >
              <ArrowLeft size={16} /> Paketlere dön
            </Link>
            <span className="rounded-full bg-ld-sky-soft px-3 py-1 text-xs font-semibold text-ld-petrol">
              İstanbul’a teslimat
            </span>
          </div>
          <Configure
            key={JSON.stringify([slug, duzenle, gun, menu, profile.userId, profile.initial])}
            catalog={{
              products: [p],
              regions: c.regions,
              addons: c.addons.filter((a) => offered(p, a)),
            }}
            edit={duzenle}
            suggested={Number(gun) || 14}
            variant={menu}
            {...profile}
          />
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
