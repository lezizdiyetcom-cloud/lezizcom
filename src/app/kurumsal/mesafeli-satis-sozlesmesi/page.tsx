import { redirect } from 'next/navigation'
import Frame from '@/components/ld/Frame'
export const dynamic = 'force-dynamic'
export default function Page() {
  const url = process.env.LD_TERMS_URL
  if (
    url?.startsWith('https://') &&
    !new URL(url).pathname.replace(/\/$/, '').endsWith('/kurumsal/mesafeli-satis-sozlesmesi')
  )
    redirect(url)
  return (
    <Frame tag="Leziz Diyet" title="Belge henüz yayımlanmadı">
      <a className="underline" href="/iletisim">
        Güncel metin için ekibimize ulaş
      </a>
    </Frame>
  )
}
