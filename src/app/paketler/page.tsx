import { getList } from '@/lib/ld/catalog'
import PackageShowcase from '@/components/PackageShowcase'
import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Beslenme Paketleri' }
export default async function Packages({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string }>
}) {
  const [{ list, issue }, q] = await Promise.all([getList(), searchParams])
  return (
    <>
      <SiteHeader />
      <main>
        <PackageShowcase
          key={q.kategori}
          all
          initial={q.kategori}
          packages={list}
          issue={issue}
        />
      </main>
      <SiteFooter />
    </>
  )
}
