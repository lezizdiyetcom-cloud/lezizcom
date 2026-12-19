'use client'
import { useEffect, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { ArrowRight, Trash2 } from 'lucide-react'
import { check, save, read, useBag, type Row, type Answer } from '@/lib/ld/bag'
import { money } from '@/lib/ld/engine'
import { Count, outline, primary } from './Controls'
const noop = () => () => {}
export default function Cart() {
  const review = false
  const rows = useBag()
  const ready = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  )
  const [output, set] = useState<{ rows: Row[]; answers: Answer[] } | null>(null)
  const [error, fail] = useState('')
  const [version, retry] = useState(0)
  useEffect(() => {
    if (!rows.length) return
    const controller = new AbortController()
    const run = () => {
      fail('')
      check(
        rows.map((x) => x.selection),
        controller.signal,
      )
        .then((answers) => {
          if (!controller.signal.aborted) set({ rows, answers })
        })
        .catch((e) => {
          if (!controller.signal.aborted) fail(e.message)
        })
    }
    const t = setTimeout(run, 100)
    return () => {
      clearTimeout(t)
      controller.abort()
    }
  }, [rows, version])
  const answers = output?.rows === rows ? output.answers : []
  const valid = answers.length === rows.length && answers.every((a) => 'price' in a) && !error
  const totals = answers.reduce(
    (t, a) => {
      if ('price' in a) {
        t.delivery += a.price.delivery * a.price.quantity
        t.sum += a.price.total
      }
      return t
    },
    { sum: 0, delivery: 0 },
  )
  function change(id: string, n: number) {
    try {
      save(
        read().flatMap((x) =>
          x.id !== id ? [x] : n ? [{ id, selection: { ...x.selection, quantity: n } }] : [],
        ),
      )
      fail('')
    } catch (e) {
      fail((e as Error).message)
    }
  }
  if (!ready) return <p>Sepetin yükleniyor…</p>
  if (!rows.length)
    return (
      <section className="rounded-3xl bg-white p-10 text-center">
        <h1 className="mb-5 font-serif text-3xl">Sepetin boş</h1>
        <Link href="/paketler" className={primary}>
          Paketleri keşfet
        </Link>
      </section>
    )
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-4xl font-semibold">{review ? 'Sipariş özeti' : 'Sepetim'}</h1>
        <Link
          href={review ? '/sepet' : '/paketler'}
          className="font-semibold underline underline-offset-4"
        >
          {review ? 'Sepeti düzenle' : '+ Paket ekle'}
        </Link>
      </div>
      {error && (
        <p role="alert" className="my-3 text-red-800">
          {error}{' '}
          <button className="underline" onClick={() => retry((x) => x + 1)}>
            Tekrar dene
          </button>
        </p>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_350px]">
        <div className="space-y-4">
          {rows.map(({ selection: s, id }, i) => {
            const response = answers[i]
            const price = response && 'price' in response ? response.price : null
            return (
              <article className="rounded-3xl bg-white p-5 shadow-sm sm:p-7" key={id}>
                <div className="flex items-start justify-between gap-3">
                  {price?.photo && (
                    <img
                      alt=""
                      src={price.photo}
                      className="mr-3 size-16 shrink-0 rounded-xl object-cover sm:size-24"
                    />
                  )}
                  <h2 className="flex-1 break-words font-serif text-2xl font-semibold">
                    {price?.title ?? s.slug}
                  </h2>
                  {!review && (
                    <button
                      className="cursor-pointer p-2"
                      aria-label={'Paketi kaldır ' + (i + 1)}
                      onClick={() => change(id, 0)}
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
                {response && 'error' in response && (
                  <p className="my-4 text-red-800">{response.error}</p>
                )}
                {price && (
                  <>
                    <p className="my-2 text-sm">
                      {price.days} gün · {price.menu !== 'Standart' ? price.menu + ' · ' : ''}
                      {price.labels.join(' · ')}
                    </p>
                    <p className="rounded-xl bg-ld-sky-soft px-3 py-2 text-sm">
                      {price.area} · {price.time}
                    </p>
                    <div className="my-4 space-y-1 text-sm">
                      <p>
                        Paket × {s.quantity} · {money(s.quantity * price.base)}
                      </p>
                      {price.custom > 0 && <p>Beslenme tercihi · {money(price.custom * s.quantity)}</p>}
                      {price.discount > 0 && (
                        <p>Öğün indirimi · −{money(price.discount * s.quantity)}</p>
                      )}
                      {price.extras.map((a, j) => (
                        <p key={j}>
                          {a.label} × {a.qty * s.quantity} · {money(a.amount * s.quantity)}
                        </p>
                      ))}
                      <p>Teslimat · {money(price.delivery * s.quantity)}</p>
                    </div>
                  </>
                )}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-ld-border pt-4">
                  {!review && (
                    <>
                      <Count
                        name={'Paket ' + (i + 1)}
                        value={s.quantity}
                        min={1}
                        set={(n) => change(id, n)}
                      />
                      <Link
                        href={
                          '/paketler/' +
                          encodeURIComponent(s.slug) +
                          '?duzenle=' +
                          encodeURIComponent(id)
                        }
                        className="text-sm font-bold underline"
                      >
                        Düzenle
                      </Link>
                    </>
                  )}
                  <b className="ml-auto text-xl">
                    {price ? money(price.total) : response ? 'Kontrol gerekli' : 'Hesaplanıyor…'}
                  </b>
                </div>
              </article>
            )
          })}
        </div>
        <aside className="rounded-3xl bg-white p-6 shadow-sm lg:sticky lg:top-36" aria-live="polite">
          <h2 className="font-serif text-2xl font-semibold">
            {rows.reduce((a, b) => a + b.selection.quantity, 0)} paket
          </h2>
          {valid ? (
            <>
              <div className="my-5 space-y-3 text-sm">
                <p className="flex justify-between">
                  Ürünler <b>{money(totals.sum - totals.delivery)}</b>
                </p>
                <p className="flex justify-between">
                  Teslimat <b>{money(totals.delivery)}</b>
                </p>
              </div>
              <p className="mb-5 flex flex-wrap justify-between gap-2 border-t border-ld-border pt-4 text-xl font-bold">
                Toplam <span>{money(totals.sum)}</span>
              </p>
              <Link className={primary + ' w-full'} href="/odeme">
                Ödemeye geç <ArrowRight size={17} />
              </Link>
            </>
          ) : (
            <p className="my-4">
              {answers.length || error ? 'Sepetini kontrol et.' : 'Tutarlar doğrulanıyor…'}
            </p>
          )}
          {review && (
            <Link className={outline + ' mt-4 w-full'} href="/sepet">
              Sepete dön
            </Link>
          )}
        </aside>
      </div>
    </>
  )
}
