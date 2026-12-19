import Frame from '@/components/ld/Frame'
import { catalogDb } from '@/lib/ld/catalog'
import Result from '@/components/ld/Result'
export const metadata = { title: 'Ödeme sonucu', robots: { index: false } }
export default async function Page({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const ref = (await searchParams).ref || ''
  const { data } = /^LD[a-f0-9]{32}$/.test(ref)
    ? await catalogDb()
        .from('ld05_payments')
        .select('state,sandbox,numbers')
        .eq('oid', ref)
        .maybeSingle()
    : { data: null }
  return (
    <Frame
      tag={data?.sandbox ? 'Test ödemesi' : 'Ödeme sonucu'}
      title={
        !data
          ? 'İşlem bulunamadı'
          : data.state === 'paid'
            ? 'Ödeme onaylandı'
            : data.state === 'failed'
              ? 'Ödeme tamamlanamadı'
              : 'Bankadan yanıt bekleniyor'
      }
    >
      <Result oid={ref} status={data?.state || ''} sandbox={!!data?.sandbox} />
      <p>{data?.numbers?.join(' · ')}</p>
      <a className="underline" href="/hesabim">
        Hesabım
      </a>
    </Frame>
  )
}
