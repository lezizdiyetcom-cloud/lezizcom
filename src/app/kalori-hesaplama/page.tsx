import Frame from '@/components/ld/Frame'
import { Calculator } from '@/components/ld/Guide'
export const metadata = { title: 'Kalori ve VKİ hesaplama' }
export default function Page() {
  return (
    <Frame tag="Kalori hesaplama" title="Günlük enerji ihtiyacın ne kadar?">
      <Calculator />
    </Frame>
  )
}
