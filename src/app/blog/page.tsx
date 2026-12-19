import Frame from '@/components/ld/Frame'
import Journal from '@/components/ld/Journal'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Sofra günlüğü · Leziz Blog' }
export default function Blog() {
  return (
    <Frame tag="Leziz Blog" title="Sofra günlüğü">
      <Journal />
    </Frame>
  )
}
