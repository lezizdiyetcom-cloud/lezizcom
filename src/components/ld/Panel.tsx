'use client'
import { useState, type ReactNode } from 'react'
import { CalendarDays, ChartLine, House, MapPin, Package, Phone } from 'lucide-react'
import { tl } from '@/lib/ld/engine'
import { btn, card, field } from './styles'
import type { Person } from '@/lib/ld/person'
type Order = {
  order_number: string
  package_title: string
  grand_total: number
  status: string
  payment_status: string
  start_date: string
  estimated_end_date: string
  weight_kg: number | null
  order_deliveries: { delivery_date: string; package_quantity: number; status: string }[]
}
const states: Record<string, string> = {
  active: 'Aktif',
  pending: 'Bekliyor',
  pending_payment: 'Ödeme bekliyor',
  paid: 'Ödendi',
  failed: 'Başarısız',
  cancelled: 'İptal',
  scheduled: 'Planlandı',
  delivered: 'Teslim edildi',
  completed: 'Tamamlandı',
  frozen: 'Donduruldu',
}
const label = (x: string) => states[x] || x
const date = (x: string) =>
  new Date(x + 'T12:00Z').toLocaleDateString('tr-TR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
const tabs = ['Genel bakış', 'Siparişlerim', 'Teslimatlar', 'Ölçümlerim', 'Profil ve adres', 'Destek']
export default function Panel({
  profile,
  orders,
  demo,
  children,
  error,
  reset,
}: {
  profile: Person
  orders: Order[]
  demo: boolean
  children?: ReactNode
  error: boolean
  reset: boolean
}) {
  const [tab, T] = useState(reset ? 4 : 0),
    [user, U] = useState(profile),
    [saved, S] = useState(false)
  const all = orders
    .flatMap((o) => (o.order_deliveries || []).map((d) => ({ ...d, o })))
    .sort((a, b) => a.delivery_date.localeCompare(b.delivery_date))
  const active = orders.filter((o) => o.status === 'active')
  const next = all.find((d) => d.o.status === 'active' && d.status === 'scheduled')
  const weights = orders
    .slice()
    .reverse()
    .filter((o) => o.weight_kg)
    .map((o) => ({ day: o.start_date, value: Number(o.weight_kg) }))
  if (user.weight_kg) weights.push({ day: 'Profil', value: Number(user.weight_kg) })
  const metrics = [
    ['Aktif paket', active.length],
    ['Sıradaki teslimat', next ? date(next.delivery_date) : '—'],
    [
      'Teslim edilen paket',
      all.reduce((a, d) => a + (d.status === 'delivered' ? Number(d.package_quantity) : 0), 0),
    ],
  ]
  return (
    <>
      {demo && (
        <p className="mb-5 rounded-xl bg-amber-100 p-4 text-sm">
          Demo hesap · Örnek veriler. Değişiklikler sayfa yenilendiğinde silinir.{' '}
          <a className="font-bold underline" href="/hesabim">
            Demodan çık
          </a>
        </p>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-[240px_1fr]">
        <nav className="grid grid-cols-2 gap-1 rounded-3xl bg-ld-petrol-dark p-3 text-sm text-white lg:grid-cols-1">
          {[House, Package, CalendarDays, ChartLine, MapPin, Phone].map((Icon, i) => (
            <button
              key={i}
              className={
                'flex items-center gap-2 rounded-xl p-3 text-left text-xs sm:text-sm ' +
                (tab === i ? 'bg-white font-bold text-ld-petrol' : 'hover:bg-white/10')
              }
              onClick={() => T(i)}
            >
              <Icon size={17} />
              {tabs[i]}
            </button>
          ))}
        </nav>
        <section className="min-w-0 space-y-5">
          {error && <p role="alert">Sipariş bilgileri alınamadı.</p>}
          {tab === 0 && (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                {metrics.map(([k, v]) => (
                  <div key={k} className="rounded-2xl bg-white p-5 shadow-sm">
                    <span className="text-xs text-ld-muted">{k}</span>
                    <b className="mt-2 block text-lg">{v}</b>
                  </div>
                ))}
              </div>
              <div className="relative isolate overflow-hidden rounded-3xl bg-ld-petrol p-7 text-white">
                <img
                  src="/ld5/2136.webp"
                  alt=""
                  className="absolute inset-y-0 right-0 -z-20 h-full w-1/2 object-cover"
                />
                <div className="absolute inset-0 -z-10 bg-linear-to-r from-ld-petrol-dark via-ld-petrol-dark/95 to-transparent" />
                <p className="text-xs font-bold text-ld-amber">TESLİMAT TAKVİMİN</p>
                <h2 className="my-5 max-w-[70%] font-serif text-3xl">
                  {next?.o.package_title || 'Yeni bir menü keşfet'}
                </h2>
                {next ? (
                  <button className={btn} onClick={() => T(2)}>
                    {next.package_quantity} paket · Planı aç
                  </button>
                ) : (
                  <a href="/paketler" className={btn}>
                    Paketlere git
                  </a>
                )}
              </div>
            </>
          )}
          {(tab === 0 || tab === 1) && (
            <div className={card}>
              <h2 className="mb-4 font-serif text-2xl">{tab ? 'Siparişlerim' : 'Son siparişler'}</h2>
              {!orders.length && !error && 'Henüz siparişin yok.'}
              {orders.slice(0, tab ? 50 : 2).map((o) => {
                const ds = all.filter((d) => d.o === o),
                  done = ds.filter((d) => d.status === 'delivered').length
                return (
                  <details
                    key={o.order_number}
                    className="border-t border-ld-border py-4 text-sm leading-7"
                  >
                    <summary className="cursor-pointer font-bold">
                      {o.package_title} · {tl(Number(o.grand_total))}
                      <span className="block font-normal">
                        {o.order_number} · {label(o.status)} · {label(o.payment_status)}
                      </span>
                    </summary>
                    {date(o.start_date)} – {date(o.estimated_end_date)}
                    {ds.length > 0 && (
                      <>
                        <progress
                          className="block w-full accent-ld-petrol"
                          value={done}
                          max={ds.length}
                        />
                        {done} / {ds.length} teslimat
                      </>
                    )}
                    <button className="ml-3 underline" onClick={() => T(2)}>
                      Takvimi aç
                    </button>
                  </details>
                )
              })}
            </div>
          )}
          {tab === 2 && (
            <div className={card}>
              <h2 className="mb-5 font-serif text-2xl">Teslimat geçmişi ve planı</h2>
              {!all.length && 'Teslimat kaydı yok.'}
              {all.map((d, i) => (
                <div
                  key={i}
                  className="flex flex-wrap items-center justify-between gap-2 border-t border-ld-border py-3 text-sm"
                >
                  <div>
                    <b>
                      {date(d.delivery_date)} · {d.package_quantity} paket
                    </b>
                    <p>
                      {d.o.order_number} · {d.o.package_title}
                    </p>
                  </div>
                  <span className="rounded-full bg-ld-sky-soft px-3 py-2">{label(d.status)}</span>
                </div>
              ))}
            </div>
          )}
          {tab === 3 && (
            <div className={card}>
              <h2 className="mb-4 font-serif text-2xl">Kilo geçmişi</h2>
              <p>Sipariş başlangıçlarına göre kayıtlı ölçümler ve profilin</p>
              {weights.map((x, i) => (
                <div className="my-6 flex items-center gap-4 text-sm" key={i}>
                  <span>{x.day}</span>
                  <div className="flex-1 rounded-full bg-ld-sky-soft">
                    <div
                      className="h-3 rounded-full bg-ld-petrol"
                      style={{ width: (100 * x.value) / Math.max(...weights.map((w) => w.value)) + '%' }}
                    />
                  </div>
                  <b>{x.value} kg</b>
                </div>
              ))}
              {user.height_cm && user.weight_kg ? (
                <p>
                  Boy {user.height_cm} cm · VKİ{' '}
                  {(user.weight_kg / (user.height_cm / 100) ** 2).toFixed(1)}
                </p>
              ) : (
                'Boy ve kilonu profilden ekleyebilirsin.'
              )}
              <button className="mt-5 underline" onClick={() => T(4)}>
                Bilgilerimi düzenle
              </button>
            </div>
          )}
          <div hidden={tab !== 4}>
            {demo ? (
              <form
                className={card + ' space-y-4'}
                onSubmit={(e) => {
                  e.preventDefault()
                  const f = new FormData(e.currentTarget)
                  U({
                    ...user,
                    full_address: String(f.get('address')),
                    weight_kg: Number(f.get('weight')),
                  })
                  S(true)
                }}
              >
                <h2 className="font-serif text-2xl">{user.full_name}</h2>
                <label className="block">
                  Örnek adres
                  <textarea required className={field} name="address" defaultValue={user.full_address} />
                </label>
                <label className="block">
                  Kilo (kg)
                  <input
                    required
                    className={field}
                    type="number"
                    min={10}
                    max={400}
                    step="0.1"
                    name="weight"
                    defaultValue={user.weight_kg || ''}
                  />
                </label>
                <button className={btn}>Demoda kaydet</button>
                {saved && <p>Demo güncellendi.</p>}
              </form>
            ) : (
              children
            )}
          </div>
          {tab === 5 && (
            <div className={card}>
              <h2 className="mb-4 font-serif text-2xl">Paket desteği</h2>
              <p className="mb-5">
                Devam eden paketin için adres değişikliği veya gün dondurma talebini sipariş numaranla
                iletebilirsin.
              </p>
              <a className={btn} href="/iletisim">
                Ekibe ulaş
              </a>
            </div>
          )}
        </section>
      </div>
    </>
  )
}
