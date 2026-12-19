'use client'
import { useState, useEffect, useSyncExternalStore } from 'react'
import { stories } from '@/lib/ld/editorial'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowRight,
  Check,
  Clock3,
  ShoppingBag,
  ChevronDown,
  Utensils,
  SlidersHorizontal,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { put, check, read } from '@/lib/ld/bag'
import {
  choices,
  variants,
  quote,
  transport,
  money,
  tl,
  starting,
  type Catalog,
  type Selection,
} from '@/lib/ld/engine'
import { Count, Cover, primary, outline } from './Controls'
const field =
  'mt-2 block w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium focus:outline-ld-petrol disabled:bg-gray-50'
const pick =
  'flex min-h-14 cursor-pointer flex-col items-center justify-center rounded-xl border border-ld-border bg-white px-2 py-3 text-sm font-bold transition hover:border-ld-sky aria-pressed:border-ld-petrol aria-pressed:bg-ld-sky-soft aria-pressed:ring-1 aria-pressed:ring-ld-petrol disabled:cursor-default disabled:opacity-40'
const panel = 'rounded-2xl border border-ld-border bg-white p-4 shadow-sm sm:p-6'
const amount = (n: number) =>
  n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL'
const requiredMark = (
  <span aria-hidden="true" className="text-red-600">
    *
  </span>
)
type Props = {
  catalog: Catalog
  initial: number
  userId: string | null
  edit?: string
  suggested?: number
  variant?: string
}
const noSubscribe = () => () => {}
export default function Configure(props: Props) {
  const hydrated = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  )
  const router = useRouter()
  useEffect(() => {
    const { data } = createClient().auth.onAuthStateChange((event, session) => {
      if (
        (event === 'SIGNED_IN' || event === 'SIGNED_OUT') &&
        (session?.user.id ?? null) !== props.userId
      )
        router.refresh()
    })
    return () => data.subscription.unsubscribe()
  }, [router, props.userId])
  if (props.edit && !hydrated) return <p>Sepetin yükleniyor…</p>
  const saved = props.edit
    ? read().find((x) => x.id === props.edit && x.selection.slug === props.catalog.products[0].slug)
        ?.selection
    : undefined
  if (props.edit && !saved) return <Link href="/sepet">Paket sepette bulunamadı. Sepete dön.</Link>
  return <Form {...props} saved={saved} />
}
function Form({
  catalog: c,
  initial,
  userId,
  edit,
  saved,
  suggested,
  variant,
}: Props & { saved?: Selection }) {
  const p = c.products[0],
    menus = variants(p),
    { diet, meals } = choices(p)
  const router = useRouter()
  const region =
    c.regions.find((x) => x.id === (saved?.region ?? initial)) ??
    (!saved && !userId && !initial
      ? (c.regions.find((r) => r.side === 'Anadolu Yakası') ?? c.regions[0])
      : undefined)
  const [side, setSide] = useState(region?.side ?? '')
  const [district, setDistrict] = useState(region?.district_id ?? 0)
  const [s, set] = useState<Selection>(() => {
    const menu =
      menus.find((v) => v.code === (saved?.variant ?? variant)) ??
      menus.find((v) => v.tiers.some((t) => t.days === suggested)) ??
      menus[0]
    const days =
      menu.tiers.find((t) => t.days === (saved?.days ?? suggested ?? 14))?.days ?? menu.tiers[0].days
    return {
      slug: p.slug,
      variant: menu.code,
      days,
      region: region?.id ?? 0,
      calorie: p.leziz_options.calories?.includes(saved?.calorie ?? 0) ? saved!.calorie : 0,
      diet: diet.find((d) => d.key === saved?.diet)?.key ?? 'standard',
      remove: (saved?.remove ?? []).filter((m) => meals.some((x) => x.key === m)),
      extras: Object.fromEntries(
        Object.entries(saved?.extras ?? {}).filter(([id]) => c.addons.some((a) => a.id === id)),
      ),
      quantity: saved?.quantity ?? 1,
    }
  })
  const [busy, loading] = useState(false),
    [message, note] = useState(''),
    [added, success] = useState(false)
  const update = (a: Partial<Selection>) => {
    set((prev) => ({ ...prev, ...a }))
    note('')
    success(false)
  }
  const v = menus.find((x) => x.code === s.variant)!
  const tier = v.tiers.find((t) => t.days === s.days)!
  const selected = c.regions.find((r) => r.id === s.region)
  const districts = new Map(
    c.regions.filter((r) => r.side === side).map((r) => [r.district_id, r.district] as const),
  )
  const calories = p.leziz_options.calories ?? []
  const pending = !selected
    ? 'Teslimat mahalleni seç.'
    : calories.length && !s.calorie
      ? 'Kalorini seç.'
      : ''
  let price: ReturnType<typeof quote> | undefined
  let problem = ''
  if (!pending) {
    try {
      price = quote(c, s)
    } catch {
      problem = 'Seçeneklerin tutarı doğrulanamadı. Lütfen tercihlerini kontrol et.'
    }
  }
  const menuDays = Array.isArray(p.sample_menu_table)
    ? p.sample_menu_table.filter((d) => Array.isArray(d?.meals) && d.meals.length)
    : []
  async function add(buy: boolean) {
    if (busy || !price) return
    loading(true)
    success(false)
    note('')
    try {
      const [res] = await check([s])
      if ('error' in res) throw new Error(res.error)
      if (JSON.stringify(res.price) !== JSON.stringify(price))
        throw new Error('Fiyat veya seçenekler değişti. Sayfayı yenileyip kontrol et.')
      put(s, edit)
      if (buy || edit) {
        router.push(buy ? '/odeme' : '/sepet')
        return
      }
      success(true)
    } catch (e) {
      note(e instanceof Error ? e.message : 'Sepete eklenemedi.')
    } finally {
      loading(false)
    }
  }
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,41fr)_minmax(0,59fr)] lg:gap-10">
      <aside className="ld-pin min-w-0 space-y-4 lg:self-start lg:space-y-6">
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm [&>img]:aspect-[auto_4/3] [&>img]:h-auto [&>img]:object-contain [&>img[src$='leziz-hero.png']]:aspect-[4/3] [&>img[src$='leziz-hero.png']]:object-cover [&>img[src$='leziz-hero.png']]:object-right">
          <Cover url={p.cover_image} title={p.title} />
        </div>
        <div className={panel}>
          <h1 className="font-serif text-2xl font-bold leading-tight">{p.title}</h1>
          <p className="mt-4 flex flex-wrap items-baseline gap-x-2 text-xs text-ld-muted">
            <strong className="text-2xl font-extrabold text-ld-petrol">{amount(starting(p))}</strong>{' '}
            günlük başlangıç fiyatı
          </p>
          <p className="mt-4 text-sm leading-6 text-ld-muted">{p.short_description}</p>
          {p.leziz_options.start_weekday_iso === 1 && (
            <p className="mt-3 text-sm font-semibold">Bu program pazartesi günleri başlar.</p>
          )}
          {(p.meal_count_text || calories.length > 0) && (
            <div className="mt-5 flex flex-wrap gap-5 border-t border-ld-border pt-4 text-sm">
              {p.meal_count_text && (
                <div>
                  <p className="mb-1 text-xs text-ld-muted">Günlük öğün</p>
                  <b>{p.meal_count_text}</b>
                </div>
              )}
              {calories.length > 0 && (
                <div>
                  <p className="mb-1 text-xs text-ld-muted">Kalori seçenekleri</p>
                  <b>{calories.join(' / ')} kcal</b>
                </div>
              )}
            </div>
          )}
        </div>
        {stories[p.woo_id] && (
          <div className={panel}>
            <h2 className="font-serif text-xl font-bold">{stories[p.woo_id][0]}</h2>
            <p className="mt-3 text-sm leading-7 text-ld-muted">{stories[p.woo_id][1]}</p>
            <details className="mt-4 border-t border-ld-border pt-4 text-sm leading-6">
              <summary className="cursor-pointer font-bold">Mutfağımızdan kapına</summary>
              <p className="mt-3">
                Diyetisyenlerimiz menüyü planlar, şeflerimiz günlük tedarik edilen malzemelerle yemekleri
                pişirir. Mevsime göre tarifler ve eşlikçiler değişebilir.
              </p>
              <p className="mt-3">
                Öğünlerini seçtiğin programa göre porsiyonlayıp ayrı ayrı paketliyoruz. İstanbul içinde
                soğuk zincirle teslim ediyoruz. Mahalleni seçtiğinde bölgenin teslimat aralığını
                görebilirsin.
              </p>
            </details>
            <p className="mt-4 text-xs leading-5 text-ld-muted">
              Görsel örnektir. Alerjin veya özel beslenme ihtiyacın varsa siparişten önce{' '}
              <Link className="underline" href="/iletisim">
                bize ulaş.
              </Link>
            </p>
          </div>
        )}
      </aside>
      <div className="min-w-0 space-y-5">
        <details className="group overflow-hidden rounded-xl bg-white shadow-sm">
          <summary className="flex min-h-13 cursor-pointer list-none items-center gap-3 bg-ld-petrol px-5 py-3 font-bold text-white hover:bg-ld-petrol-dark [&::-webkit-details-marker]:hidden">
            <Utensils size={18} />
            Örnek Menü
            <ChevronDown size={18} className="ml-auto transition-transform group-open:rotate-180" />
          </summary>
          <div className="space-y-4 p-4 text-sm">
            {menuDays.length ? (
              menuDays.map((d, i) => (
                <section
                  key={i}
                  className="rounded-xl border border-ld-border p-4 [overflow-wrap:anywhere]"
                >
                  <h3 className="border-b border-ld-border pb-2 font-bold">
                    {d.day || i + 1 + '. Gün'}
                  </h3>
                  <ul className="space-y-3 pt-3">
                    {d.meals.filter(Boolean).map((m, j) => (
                      <li key={j}>
                        <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-ld-petrol">
                          <span>{m.title}</span>
                          {m.kcal && (
                            <span className="rounded-md bg-ld-sky-soft px-2 py-1 text-xs">{m.kcal}</span>
                          )}
                        </div>
                        {m.desc && (
                          <p className="mt-1 whitespace-pre-line text-sm leading-5 text-ld-muted">
                            {m.desc}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              ))
            ) : (
              <p>Bu paket için örnek menü hazırlanmaktadır.</p>
            )}
          </div>
        </details>
        <div className={panel}>
          <p className="mb-5 border-b border-ld-border pb-4 text-xs text-ld-muted">
            Kategori <strong className="ml-1 text-ld-petrol">{p.category}</strong>
          </p>
          <fieldset disabled={busy} className="min-w-0 space-y-5">
            <section className="space-y-5 text-sm font-semibold">
              <label className="block">
                İl Seçimi {requiredMark}
                <select className={field} required>
                  <option>İstanbul</option>
                </select>
              </label>
              <label className="block">
                Adres Seçimi {requiredMark}
                <select
                  id="ld-side"
                  className={field}
                  required
                  value={side}
                  onChange={(e) => {
                    const next = c.regions.find((r) => r.side === e.target.value)
                    setSide(e.target.value)
                    setDistrict(next?.district_id ?? 0)
                    update({ region: next?.id ?? 0 })
                  }}
                >
                  {!side && (
                    <option value="" disabled>
                      Yaka seçin
                    </option>
                  )}
                  {Array.from(new Set(c.regions.map((r) => r.side))).map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex min-w-0 flex-col justify-between">
                  <span>Lütfen teslimat ilçesini seçin {requiredMark}</span>
                  <select
                    id="ld-district"
                    disabled={!side}
                    required
                    value={district}
                    className={field + ' enabled:border-ld-coral'}
                    onChange={(e) => {
                      const id = Number(e.target.value)
                      setDistrict(id)
                      update({ region: c.regions.find((r) => r.district_id === id)?.id ?? 0 })
                    }}
                  >
                    {!district && (
                      <option value={0} disabled>
                        İlçe seçin
                      </option>
                    )}
                    {Array.from(districts).map(([id, n]) => (
                      <option key={id} value={id}>
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex min-w-0 flex-col justify-between">
                  <span>
                    {districts.get(district)} Teslimat Yapılan Mahalleler {requiredMark}
                  </span>
                  <select
                    id="ld-area"
                    disabled={!district}
                    required
                    className={field + ' enabled:border-ld-coral'}
                    value={s.region}
                    onChange={(e) => update({ region: Number(e.target.value) })}
                  >
                    {!s.region && (
                      <option value={0} disabled>
                        Mahalle seçin
                      </option>
                    )}
                    {c.regions
                      .filter((r) => r.district_id === district)
                      .map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                  </select>
                </label>
              </div>
              {userId && (
                <p className="text-xs text-ld-muted">
                  {initial && s.region === initial
                    ? 'Hesabım’daki bölgen seçildi.'
                    : selected
                      ? 'Bu seçim kayıtlı adresini değiştirmez.'
                      : 'Kayıtlı bölge doğrulanamadı. Teslimat bölgeni seç.'}
                </p>
              )}
              {selected && (
                <div aria-live="polite">
                  <div className="flex items-center gap-2 rounded-lg border border-ld-sky/40 bg-ld-sky-soft px-3 py-2 text-xs text-ld-petrol">
                    <Clock3 className="shrink-0" size={16} />
                    <span>
                      {selected.name} · {selected.delivery_time_note || 'Soğuk zincir teslimat'}
                    </span>
                  </div>
                  <div className="mt-5 border-t border-ld-border pt-5">
                    <h2 className="text-base font-bold">{selected.district} İçin Ek Ücret</h2>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-ld-border bg-slate-50 p-3 text-xs">
                      <span>{s.days} günlük teslimat · Paket başına</span>
                      <b className="text-sm">{amount(transport(selected, s.days) / 100)}</b>
                    </div>
                  </div>
                </div>
              )}
            </section>
            <section>
              {menus.length > 1 && (
                <label className="mt-5 block text-sm font-bold">
                  Ofis menüsü
                  <select
                    className={field}
                    value={s.variant}
                    onChange={(e) => {
                      const m = menus.find((a) => a.code === e.target.value)!
                      update({
                        variant: m.code,
                        days: m.tiers.some((t) => t.days === s.days) ? s.days : m.tiers[0].days,
                      })
                    }}
                  >
                    {menus.map((m) => (
                      <option key={m.code} value={m.code}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <div className="mt-5 flex flex-wrap items-end gap-4 border-b border-ld-border pb-5">
                <label className="block w-full min-w-0 text-sm font-bold sm:w-72">
                  Paket Süresi {requiredMark}
                  <select
                    id="ld-days"
                    required
                    className={field}
                    value={s.days}
                    onChange={(e) => update({ days: Number(e.target.value) })}
                  >
                    {v.tiers.map((t) => (
                      <option key={t.days} value={t.days}>
                        {t.days} Günlük · {tl(Math.round((t.total_price * 100) / t.days) / 100)} / gün
                      </option>
                    ))}
                  </select>
                </label>
                <strong className="sm:pb-2.5">{amount(tier.total_price)}</strong>
              </div>
              {(calories.length > 0 || diet.length > 1 || meals.length > 0) && (
                <h2 className="mt-5 flex items-center gap-2 text-sm font-extrabold">
                  <SlidersHorizontal size={16} />
                  Paketinizi Özelleştirin
                </h2>
              )}
              {calories.length > 0 && (
                <label className="mt-5 block text-sm font-bold">
                  Günlük kalori
                  <select
                    className={field}
                    required
                    value={s.calorie}
                    onChange={(e) => update({ calorie: Number(e.target.value) })}
                  >
                    <option value={0} disabled>
                      Kalori seç
                    </option>
                    {calories.map((k) => (
                      <option value={k} key={k}>
                        {k} kcal
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {diet.length > 1 && (
                <>
                  <p className="mt-6 text-sm font-bold">Beslenme tercihi</p>
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {diet.map((d) => (
                      <button
                        type="button"
                        key={d.key}
                        className={pick}
                        aria-pressed={s.diet === d.key}
                        onClick={() => update({ diet: d.key })}
                      >
                        {d.label}
                        <small className="mt-1 font-medium">
                          {d.price ? '+' + tl(d.price) + '/gün' : 'Dahil'}
                        </small>
                      </button>
                    ))}
                  </div>
                </>
              )}
              {meals.length > 0 && (
                <>
                  <p className="mt-6 text-sm font-bold">Çıkarmak istediğin öğünler</p>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {meals.map((m) => {
                      const on = s.remove.includes(m.key)
                      return (
                        <button
                          type="button"
                          key={m.key}
                          disabled={!on && s.remove.length >= 2}
                          aria-pressed={on}
                          className={pick}
                          onClick={() =>
                            update({
                              remove: on ? s.remove.filter((x) => x !== m.key) : [...s.remove, m.key],
                            })
                          }
                        >
                          {on ? '✓ ' : ''}
                          {m.label}
                          <small className="mt-1 font-medium">−{tl(m.price)}/gün</small>
                        </button>
                      )
                    })}
                  </div>
                </>
              )}
            </section>
            {c.addons.length > 0 && (
              <details className="border-t border-ld-border pt-5">
                <summary className="cursor-pointer text-sm font-bold">
                  Ek ürünler · {Object.values(s.extras).reduce((a, b) => a + b, 0)} adet
                </summary>
                <p className="my-3 text-xs text-ld-muted">
                  Seçilen adetler her paket için bir kez eklenir.
                </p>
                {c.addons.map((a) => (
                  <div
                    key={a.id}
                    className="flex flex-wrap items-center justify-between gap-3 border-t border-ld-border py-4"
                  >
                    <div className="min-w-36 flex-1 text-sm">
                      <b>
                        {a.title} · {tl(a.price)}
                      </b>
                      <p className="text-xs text-ld-muted">{a.description}</p>
                    </div>
                    <Count
                      name={a.title}
                      value={s.extras[a.id] ?? 0}
                      set={(n) => {
                        const extras = { ...s.extras }
                        if (n) extras[a.id] = n
                        else delete extras[a.id]
                        update({ extras })
                      }}
                    />
                  </div>
                ))}
              </details>
            )}
          </fieldset>
          <section className="mt-6 border-t border-ld-border pt-5" aria-live="polite">
            <div className="flex items-center justify-between gap-2">
              <b>Paket adedi</b>
              <Count
                name="Paket"
                value={s.quantity}
                min={1}
                set={(quantity) => {
                  if (!busy) update({ quantity })
                }}
              />
            </div>
            <div className="my-4 space-y-2 border-y border-ld-border py-4 text-sm">
              <div className="flex justify-between">
                <span>
                  {s.days} günlük paket × {s.quantity}
                </span>
                <b>{tl(tier.total_price * s.quantity)}</b>
              </div>
              {price &&
                (
                  [
                    ['Beslenme tercihi', price.custom],
                    ['Öğün indirimi', -price.discount],
                    ['Ek ürünler', price.extra],
                    ['Teslimat', price.delivery],
                  ] as const
                ).map(([k, x]) =>
                  x || k === 'Teslimat' ? (
                    <div className="flex justify-between" key={k}>
                      <span>{k}</span>
                      <b>{money(x * s.quantity)}</b>
                    </div>
                  ) : null,
                )}
            </div>
            {price ? (
              <div className="flex items-center justify-between text-lg">
                <b>Toplam</b>
                <strong className="text-2xl">{money(price.total)}</strong>
              </div>
            ) : (
              <p>{pending || problem}</p>
            )}
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button className={outline} disabled={!price || busy} onClick={() => add(false)}>
                <ShoppingBag size={18} />
                {edit ? 'Değişiklikleri kaydet' : 'Sepete ekle'}
              </button>
              <button className={primary} disabled={!price || busy} onClick={() => add(true)}>
                Hemen al <ArrowRight size={17} />
              </button>
            </div>
            {busy && <p className="mt-4">Fiyat kontrol ediliyor…</p>}
            {message && (
              <p className="mt-4 text-red-800" role="alert">
                {message}
              </p>
            )}
            {added && (
              <Link className="mt-4 flex items-center gap-2 font-bold underline" href="/sepet">
                <Check size={18} /> Eklendi · Sepeti gör
              </Link>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
