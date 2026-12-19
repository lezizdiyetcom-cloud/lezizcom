import Frame from '@/components/ld/Frame'
import Account from '@/components/ld/Account'

import { person } from '@/lib/ld/session'
import { catalogDb, loadCatalog } from '@/lib/ld/catalog'
import Panel from '@/components/ld/Panel'
import { plus, schedule } from '@/lib/ld/calendar'
export const metadata = { title: 'Hesabım', robots: { index: false } }
export const dynamic = 'force-dynamic'
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const params = await searchParams
  const allowed = process.env.NODE_ENV === 'development' || process.env.LD_ACCOUNT_DEMO === '1'
  if (allowed && params.demo === '1') {
    const now = new Date(Date.now() + 10800000).toISOString().slice(0, 10)
    const orders = [4, 31, 62].map((n, i) => {
      let start = plus(now, -n)
      if (new Date(start).getUTCDay() === 0) start = plus(start, 1)
      const plan = schedule(start, 'every_day_sat_double', 14, 1, [])
      return {
        order_number: 'DEMO-0' + (3 - i),
        package_title: 'Kilo Verme & Dengeli Beslenme',
        grand_total: 14420,
        status: i ? 'completed' : 'active',
        payment_status: 'paid',
        weight_kg: 70 + i,
        start_date: start,
        estimated_end_date: plan.end,
        order_deliveries: plan.deliveries.map((d) => ({
          delivery_date: d.date,
          package_quantity: d.count,
          status: d.date <= now ? 'delivered' : 'scheduled',
        })),
      }
    })
    return (
      <Frame tag="Hesabım · Demo" title="Merhaba, Deniz">
        <Panel
          demo
          error={false}
          reset={false}
          profile={{
            full_name: 'Deniz Demo',
            email: 'demo@example.org',
            phone: '',
            height_cm: 175,
            weight_kg: 69,
            age: 30,
            allergies: '',
            neighborhood_id: 0,
            full_address: 'Örnek adres, İstanbul',
          }}
          orders={orders}
        />
      </Frame>
    )
  }

  const u = await person()
  const orders = u
    ? await catalogDb()
        .from('orders')
        .select(
          'id,order_number,weight_kg,package_title,grand_total,status,payment_status,start_date,estimated_end_date,order_deliveries(delivery_date,package_quantity,status)',
        )
        .eq('user_id', u.id)
        .order('created_at', { ascending: false })
        .limit(50)
    : null
  const owned = orders?.data || []
  const updates =
    u && owned.length
      ? (
          await catalogDb()
            .from('ld12_history')
            .select('order_id,created_at,content')
            .eq('kind', 'customer')
            .in(
              'order_id',
              owned.map((x) => x.id),
            )
            .order('created_at', { ascending: false })
            .limit(25)
        ).data || []
      : []
  const areas = u ? (await loadCatalog([])).regions : []
  if (u)
    return (
      <Frame tag="Hesabım" title={'Merhaba, ' + (u.profile.full_name?.split(' ')[0] || 'Leziz üyesi')}>
        {!!updates.length && (
          <details className="mb-6 rounded-2xl border border-ld-border bg-white p-5">
            <summary className="cursor-pointer font-bold">Sipariş mesajlarım ({updates.length})</summary>
            {updates.map((n, i) => (
              <article key={i} className="mt-3 border-t border-ld-border py-3">
                <b>
                  {owned.find((x) => x.id === n.order_id)?.order_number} ·{' '}
                  {new Date(n.created_at).toLocaleDateString('tr-TR', { timeZone: 'Europe/Istanbul' })}
                </b>
                <p>{n.content}</p>
              </article>
            ))}
          </details>
        )}
        <Panel
          demo={false}
          error={!!orders?.error}
          reset={!!params.reset || 'reset' in params}
          orders={orders?.data || []}
          profile={u.profile}
        >
          <Account profile={u.profile} regions={areas} />
        </Panel>
      </Frame>
    )
  return (
    <Frame tag="Hesabım" title="Leziz Diyet’e hoş geldin">
      {allowed && (
        <a className="mb-6 inline-block font-bold underline" href="/hesabim?demo=1">
          Demo hesabı incele ↗
        </a>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Account profile={null} regions={[]} />
        <div className="relative overflow-hidden rounded-3xl">
          <img className="aspect-[4/3] w-full object-cover" alt="" src="/ld5/2231.webp" />
          <p className="absolute inset-x-0 bottom-0 bg-ld-petrol-dark/90 p-6 text-white">
            Teslimat adresini kaydet, siparişlerini ve planlanan teslimatlarını tek yerden takip et.
          </p>
        </div>
      </div>
    </Frame>
  )
}
