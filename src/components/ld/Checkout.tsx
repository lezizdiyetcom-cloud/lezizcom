'use client'
import { useState, useEffect, useRef } from 'react'
import { useBag, save, read, check, type Row } from '@/lib/ld/bag'
import { money, type Quote } from '@/lib/ld/engine'
import type { Person } from '@/lib/ld/person'
import DeliveryCalendar from './DeliveryCalendar'
import { CalendarDays, Trash2 } from 'lucide-react'
import { earliest, plans, starts, schedule, type Dates, type Plan } from '@/lib/ld/calendar'
import { card, field, btn } from './styles'
import PersonFields from './PersonFields'
const day = (x: string) =>
  new Date(x + 'T12:00:00Z').toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    weekday: 'short',
    year: 'numeric',
    timeZone: 'Europe/Istanbul',
  })
type Props = {
  profile: Person | null
  calendar: Dates
  options: { eft: boolean; paytr: boolean; sandbox: boolean; terms: string; privacy: string }
}
type Bank = { numbers: string[]; iban: string; owner: string; amount: number }
export default function Checkout({ profile, calendar, options: o }: Props) {
  const [now, tick] = useState(calendar.now)
  useEffect(() => {
    const base = Date.now()
    tick(calendar.now)
    const timer = setInterval(() => tick(calendar.now + Date.now() - base), 1000)
    return () => clearInterval(timer)
  }, [calendar.now])
  const live = { ...calendar, first: earliest(new Date(now)) }
  const rows = useBag()
  const [checked, C] = useState<{ rows: Row[]; quotes: Quote[] }>(),
    [msg, M] = useState(''),
    [busy, B] = useState(false),
    [corp, K] = useState(false),
    [plan, P] = useState<Plan>('every_day_sat_double'),
    [dates, D] = useState<Record<string, string>>({}),
    [coupon, U] = useState(''),
    [discount, A] = useState<{ code: string; rows: Row[]; value: number }>(),
    [bank, F] = useState<Bank>(),
    [token, T] = useState(''),
    [ready, R] = useState(false)
  const attempt = useRef({ key: '', oid: '' })
  useEffect(() => {
    R(true)
    if (!rows.length) return
    const controller = new AbortController()
    check(
      rows.map((r) => r.selection),
      controller.signal,
    )
      .then((a) => {
        if (!controller.signal.aborted)
          C({
            rows,
            quotes: a.map((x) => {
              if ('error' in x) throw Error(x.error)
              return x.price
            }),
          })
      })
      .catch(() => {
        if (!controller.signal.aborted) M('Sepet doğrulanamadı. Sepetine dönüp seçimlerini yenile.')
      })
    return () => controller.abort()
  }, [rows])
  const quotes = checked?.rows === rows ? checked.quotes : []
  // Keep the date shown to the buyer even across the noon cutoff.
  useEffect(() => {
    if (!quotes.length) return
    D((old) => {
      const next = { ...old }
      let changed = false
      rows.forEach(({ id }, i) => {
        if (!next[id]) {
          const first = starts(
            { ...calendar, first: earliest(new Date(now)) },
            plan,
            !!quotes[i].monday,
          )[0]
          if (first) {
            next[id] = first
            changed = true
          }
        }
      })
      return changed ? next : old
    })
  }, [checked, rows, plan, calendar, live.first])
  const sum = quotes.reduce((s, x) => s + x.total, 0)
  const off = discount?.rows === rows && discount.code === coupon ? discount.value : 0
  const amount = sum - off
  const form = useRef<HTMLFormElement>(null)
  async function send(preview: boolean) {
    if (busy || !form.current || quotes.length !== rows.length) return
    if (
      !preview &&
      rows.some(({ id }, i) => !starts(live, plan, !!quotes[i].monday).includes(dates[id]))
    ) {
      M('Lütfen uygun bir başlangıç günü seç.')
      return
    }
    B(true)
    M('')
    try {
      const f = new FormData(form.current)
      f.set('sum', String(sum))
      f.set('amount', String(amount))
      f.set('items', JSON.stringify(rows.map((x) => x.selection)))
      if (preview) f.set('preview', '1')
      else {
        const key = JSON.stringify([...f.entries()])
        if (key !== attempt.current.key)
          attempt.current = { key, oid: 'LD' + crypto.randomUUID().replaceAll('-', '') }
        f.set('oid', attempt.current.oid)
        sessionStorage.setItem(attempt.current.oid, JSON.stringify(rows))
      }
      const res = await fetch('/api/odeme', { method: 'POST', body: f, headers: { 'x-ld': '1' } })
      const data = await res.json()
      if (!res.ok) {
        M(data.error)
        return
      }
      if (preview) {
        if (data.sum !== sum) {
          M('Fiyat değişti, sayfayı yenile.')
          return
        }
        A({ code: coupon, rows, value: sum - data.amount })
        return
      }
      if (data.token) T(data.token)
      else if (data.numbers) {
        F(data)
        if (JSON.stringify(read()) === JSON.stringify(rows)) save([])
      }
      window.scrollTo(0, 0)
    } catch {
      M('Bağlantı kurulamadı. Yeniden denemeden önce sipariş durumunu kontrol et.')
    } finally {
      B(false)
    }
  }
  if (bank)
    return (
      <section className={card}>
        <h2 className="font-serif text-2xl">Havale bekleniyor</h2>
        <p className="my-4">Siparişin kaydedildi. Havale açıklamasına {bank.numbers.join(', ')} yaz.</p>
        <b>
          {money(bank.amount)} · {bank.owner}
        </b>
        <p className="my-4 break-all">{bank.iban}</p>
        <a href="/hesabim" className="underline">
          Hesabıma dön
        </a>
      </section>
    )
  if (token)
    return (
      <div className={card}>
        {o.sandbox && <p>PayTR test işlemi</p>}
        <iframe
          className="h-[820px] w-full"
          title="PayTR kartla ödeme"
          src={'https://www.paytr.com/odeme/guvenli/' + encodeURIComponent(token)}
        />
        <a target="_top" className="underline" href={'/odeme/sonuc?ref=' + attempt.current.oid}>
          Ödeme durumunu kontrol et
        </a>
      </div>
    )
  if (!ready || !quotes.length)
    return (
      <p>
        {msg || (ready && !rows.length ? 'Sepetin boş.' : 'Sepetin doğrulanıyor…')}{' '}
        <a href="/sepet" className="underline">
          Sepete dön
        </a>
      </p>
    )
  const configured = (o.eft || o.paytr) && o.terms && o.privacy
  return (
    <form
      ref={form}
      onSubmit={(e) => {
        e.preventDefault()
        send(false)
      }}
      className="grid items-start gap-6 text-sm lg:grid-cols-[minmax(0,1fr)_390px]"
    >
      <div className="min-w-0 space-y-5">
        <section className={card}>
          <h2 className="mb-2 font-serif text-xl">
            <CalendarDays className="mr-2 inline" />
            Başlangıç ve teslimat günleri
          </h2>
          {rows.map(({ id, selection: s }, i) => {
            const q = quotes[i],
              available = starts(live, plan, !!q.monday),
              start = dates[id] || available[0]
            if (!start) return <p key={id}>Uygun gün bulunamadı.</p>
            const scheduleInfo = schedule(start, plan, s.days, s.quantity, calendar.closed)
            return (
              <div key={id} className="space-y-3 border-t border-ld-border py-3">
                <h3 className="font-bold">
                  {q.title} × {s.quantity}
                </h3>
                <DeliveryCalendar
                  key={plan + live.first}
                  now={now}
                  available={available}
                  start={start}
                  closed={calendar.closed}
                  index={i}
                  mon={!!q.monday}
                  choose={(x) => D({ ...dates, [id]: x })}
                />
                {i === 0 && (
                  <div className="space-y-2">
                    {' '}
                    <label className="font-bold">
                      Teslimat günleri {rows.length > 1 && '· Tüm paketler için'}
                      <select
                        name="plan"
                        className={field}
                        value={plan}
                        onChange={(e) => {
                          P(e.target.value as Plan)
                          D({})
                        }}
                      >
                        {Object.entries(plans).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </label>
                    <p className="my-4 text-xs leading-5 text-ld-muted">
                      12.00’den önce en erken ertesi gün, 12.00 ve sonrasında iki gün sonra
                      başlayabilirsin. Kapalı günler atlanır.
                    </p>
                  </div>
                )}{' '}
                {!available.includes(start) ? (
                  <p role="alert" className="text-red-800">
                    Başlangıç süresi geçti. Yeni bir tarih seç.
                  </p>
                ) : (
                  <details className="rounded-xl bg-ld-sky-soft p-4 text-sm leading-6">
                    <summary className="cursor-pointer">
                      <b>
                        {day(start)} – {day(scheduleInfo.end)}
                      </b>
                      <br />
                      {s.days} günlük menü · {scheduleInfo.deliveries.length} sevkiyat · Son teslimat{' '}
                      {day(scheduleInfo.deliveries[scheduleInfo.deliveries.length - 1].date)}
                    </summary>
                    {scheduleInfo.deliveries.map((x) => (
                      <p key={x.date}>
                        {day(x.date)} · {x.count} paket{' '}
                        {(x.count > s.quantity || x.date < start) && '· Pazar dahil'}
                      </p>
                    ))}
                  </details>
                )}
                <p className="font-semibold">
                  {q.area} · {q.time}
                </p>
                <label className="block">
                  Açık teslimat adresi *
                  <textarea
                    name={'addr' + i}
                    className={field}
                    required
                    minLength={8}
                    maxLength={350}
                    defaultValue={
                      profile?.neighborhood_id === s.region ? profile.full_address || '' : ''
                    }
                  />
                </label>
                <a
                  className="underline"
                  href={'/paketler/' + s.slug + '?duzenle=' + encodeURIComponent(id)}
                >
                  Teslimat bölgesini değiştir
                </a>
              </div>
            )
          })}
        </section>
        {!profile && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-ld-petrol-dark p-4 text-white ">
            <div>
              <b className="block text-lg text-ld-amber">Teslimatlarını hesabından takip et</b>Adresini
              kaydetmek için üye ol veya misafir olarak devam et.
            </div>
            <div className="flex gap-4 items-center">
              <a href="/hesabim">Giriş yap</a>
              <a
                href="/hesabim?kayit=1"
                className="rounded-xl bg-white px-4 py-3 font-bold text-ld-petrol"
              >
                Üye ol
              </a>
            </div>
          </div>
        )}
        <section className={card}>
          <h2 className="mb-2 font-serif text-xl">Kişisel bilgiler</h2>
          <PersonFields profile={profile} />
          <label className="mt-4 block font-semibold">
            Kurye notu
            <textarea className={field} name="note" maxLength={300} />
          </label>
        </section>
        <section className={card + ' space-y-4'}>
          <h2 className="font-serif text-2xl">Fatura bilgileri</h2>
          <label className="block">
            Fatura türü
            <select className={field} name="invoice" onChange={(e) => K(e.target.value === 'corporate')}>
              <option value="individual">Bireysel</option>
              <option value="corporate">Kurumsal</option>
            </select>
          </label>
          {corp && (
            <>
              <label className="block">
                Firma unvanı
                <input className={field} name="company" maxLength={160} required />
              </label>
              <label className="block">
                Vergi dairesi
                <input className={field} name="office" maxLength={120} required />
              </label>
            </>
          )}
          <label className="block">
            {corp ? 'Vergi numarası' : 'T.C. kimlik numarası'}
            <input
              className={field}
              inputMode="numeric"
              pattern={corp ? '[0-9]{10}' : '[0-9]{11}'}
              name="tax"
              required
            />
          </label>
          <label className="block">
            Fatura adresi (teslimat adresinden farklıysa)
            <textarea name="billing" className={field} maxLength={350} />
          </label>
        </section>
      </div>
      <aside
        className={
          card + ' space-y-4 lg:sticky lg:top-36 lg:max-h-[calc(100dvh-155px)] lg:overflow-auto'
        }
      >
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl">Sipariş özeti</h2>
          <a href="/sepet" className="underline">
            Düzenle
          </a>
        </div>
        {quotes.map((q, i) => (
          <div key={i} className="rounded-xl bg-ld-sky-soft p-3">
            <button
              type="button"
              className="float-right p-2"
              aria-label={q.title + ' kaldır'}
              disabled={busy}
              onClick={() => {
                C(undefined)
                save(rows.filter((_, j) => j !== i))
              }}
            >
              <Trash2 size={16} />
            </button>
            <b>{q.title}</b>
            <p className="my-2 text-xs text-ld-muted">
              {q.days} gün × {q.quantity} · {q.area}
            </p>
            <p>{money(q.total)}</p>
          </div>
        ))}
        <div className="flex items-end gap-2">
          <label>
            Kupon kodu
            <input
              className={field}
              name="coupon"
              value={coupon}
              disabled={busy}
              onChange={(e) => {
                U(e.target.value)
                A(undefined)
              }}
            />
          </label>
          <button className={btn} type="button" disabled={busy || !coupon} onClick={() => send(true)}>
            Uygula
          </button>
        </div>
        <p>Teslimat dahil · {money(quotes.reduce((a, b) => a + b.delivery * b.quantity, 0))}</p>
        {off > 0 && <p>Kupon indirimi −{money(off)}</p>}
        <p className="flex flex-wrap justify-between border-y border-ld-border py-4 text-xl font-bold">
          Toplam <span>{money(amount)}</span>
        </p>
        {o.paytr && (
          <label className="block rounded-xl border border-ld-border p-4 has-checked:bg-ld-sky-soft">
            <input type="radio" name="method" value="paytr" defaultChecked /> Kartla ödeme · PayTR{' '}
            {o.sandbox ? '(TEST)' : ''}
          </label>
        )}
        {o.eft && (
          <label className="block rounded-xl border border-ld-border p-4 has-checked:bg-ld-sky-soft">
            <input type="radio" name="method" value="eft" defaultChecked={!o.paytr} /> Havale / EFT
          </label>
        )}
        {configured ? (
          <label className="block text-xs leading-5">
            <input name="accept" required type="checkbox" />{' '}
            <a className="underline" href={o.terms} target="_blank" rel="noopener">
              Mesafeli satış sözleşmesini
            </a>{' '}
            ve{' '}
            <a className="underline" href={o.privacy} target="_blank" rel="noopener">
              aydınlatma metnini
            </a>{' '}
            okudum, siparişi onaylıyorum.
          </label>
        ) : (
          <p>
            Ödeme henüz kullanıma açılmadı.{' '}
            <a className="underline" href="/iletisim">
              Bize ulaş.
            </a>
          </p>
        )}
        <button
          className={btn + ' w-full'}
          disabled={
            rows.some(({ id }, i) => {
              const a = starts(live, plan, !!quotes[i].monday)
              return !a.length || (!!dates[id] && !a.includes(dates[id]))
            }) ||
            !configured ||
            busy ||
            (!!coupon && !off)
          }
        >
          {busy ? 'Kontrol ediliyor…' : 'Siparişi onayla'}
        </button>
        <p role="alert" className="text-red-800">
          {msg}
        </p>
      </aside>
    </form>
  )
}
