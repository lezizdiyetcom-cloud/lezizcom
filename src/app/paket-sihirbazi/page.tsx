import Frame from '@/components/ld/Frame'
import { Guide } from '@/components/ld/Guide'
import { getList } from '@/lib/ld/catalog'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Paket sihirbazı' }
export default async function Page() {
  const { list, issue } = await getList()
  return (
    <Frame tag="Paket sihirbazı" title="Gününe uygun paketi bul">
      {issue || <Guide list={list} />}
    </Frame>
  )
}
