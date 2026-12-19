'use client'
import { useState } from 'react'
import { btn, field, card } from './styles'
import { variants, tl, type Product } from '@/lib/ld/engine'
import { ArrowRight, Check } from 'lucide-react'
const groups = [
  ['Günlük dengeli beslenme', [2136, 2230, 2231, 2247, 2233, 1723]],
  ['Ofiste öğle yemeği', [2887]],
  ['Antrenman günleri', [2237, 2238, 2239, 2240, 1723]],
  ['İki ana öğün', [2142, 2232]],
  ['Özel programları incele', [2139, 2241, 2242, 2234, 2235, 2236, 2245, 2246, 2518, 2536, 3107, 2229]],
] as const
const prefs = [
  ['Tercihim yok', []],
  ['Glutensiz', [2230, 2232, 2233, 2247, 2242]],
  ['Vejetaryen', [2231, 2887]],
  ['Glutensiz ve laktozsuz', [2233, 2247]],
  ['Glutensiz ve süt ürünsüz', [2247]],
  ['Tavuk ve balık', [2238]],
  ['Tavuk ve kırmızı et', [2237, 2240]],
] as const
export function Guide({ list }: { list: Product[] }) {
  const [g, G] = useState(0),
    [p, P] = useState(0),
    [days, D] = useState(14),
    [budget, B] = useState('')
  const goal = groups[g][1] as readonly number[]
  const pref = prefs[p][1] as readonly number[]
  const ranked = list
    .filter((x) => !p || pref.includes(+x.woo_id))
    .flatMap((x) =>
      variants(x)
        .filter((v) => p !== 2 || +x.woo_id !== 2887 || ['office_4', 'office_5'].includes(v.code))
        .flatMap((v) =>
          v.tiers.map((t) => {
            const daily = Number(t.total_price) / t.days,
              match = goal.includes(+x.woo_id),
              extra = +budget > 0 ? Math.max(0, daily - Number(budget)) : 0
            return {
              x,
              v,
              t,
              daily,
              match,
              extra,
              key: x.slug + '/' + v.code,
              score:
                (match ? 0 : 50) +
                Math.abs(days - t.days) * 2 +
                (extra ? 20 + extra / 10 : 0) +
                daily / 10000,
            }
          }),
        ),
    )
    .sort((a, b) => a.score - b.score)
  const unique = ranked.filter((r, i) => ranked.findIndex((z) => z.key === r.key) === i)
  const top = [...unique, ...ranked.filter((r) => !unique.includes(r))].slice(0, 3)
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[350px_1fr]">
      <section className="space-y-5 rounded-3xl bg-ld-petrol-dark p-6 text-sm text-white">
        <h2 className="font-serif text-2xl">Nasıl bir gün planlıyorsun?</h2>
        <div className="grid gap-2">
          {groups.map(([label], j) => (
            <button
              key={j}
              aria-pressed={g === j}
              onClick={() => G(j)}
              className={
                'flex items-center justify-between rounded-xl border border-white/20 p-3 text-left ' +
                (j === g ? 'bg-white font-bold text-ld-petrol' : '')
              }
            >
              {label}
              {j === g && <Check size={17} />}
            </button>
          ))}
        </div>
        <label className="block">
          Beslenme tercihi
          <select className={field} value={p} onChange={(e) => P(+e.target.value)}>
            {prefs.map(([x], i) => (
              <option key={x} value={i}>
                {x}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          Tercih ettiğin süre
          <select className={field} value={days} onChange={(e) => D(+e.target.value)}>
            {[3, 5, 7, 10, 14, 20, 21, 30].map((n) => (
              <option key={n} value={n}>
                {n} gün
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          Günlük bütçe (TL) · isteğe bağlı
          <input
            type="number"
            min="1"
            className={field}
            value={budget}
            placeholder="Sınır yok"
            onChange={(e) => B(e.target.value)}
          />
        </label>
        <button
          className="underline"
          onClick={() => {
            G(0)
            D(14)
            B('')
            P(0)
          }}
        >
          Seçimleri sıfırla
        </button>
      </section>
      <section aria-live="polite" className="space-y-4">
        <h2 className="font-serif text-2xl">Sana göre seçenekler</h2>
        <p className="text-sm">
          Öğün düzenin, süre ve bütçene göre sıralandı. Teslimat ve ek tercihler hariçtir.
        </p>
        {unique.length < 3 && (
          <p className="text-sm">
            Bu tercihle {unique.length} menü eşleşti. Aynı menünün farklı sürelerini de
            karşılaştırabilirsin.
          </p>
        )}
        {top.map(({ x, v, t, daily, extra, match, key }, i) => (
          <a
            key={key + t.days}
            href={'/paketler/' + x.slug + '?gun=' + t.days + '&menu=' + encodeURIComponent(v.code)}
            className="group grid overflow-hidden rounded-3xl border border-ld-border bg-white shadow-sm transition hover:shadow-md sm:grid-cols-[30%_1fr]"
          >
            <img
              className="h-40 w-full object-cover sm:h-full"
              src={'/ld5/' + x.woo_id + '.webp'}
              alt=""
            />
            <div className="p-5">
              <span className="text-xs font-bold text-ld-petrol">
                {i + 1} / {match ? groups[g][0] : 'Farklı öğün düzeni'} ·{' '}
                {days === t.days ? 'Seçtiğin süre' : 'Alternatif süre'}
              </span>
              <h3 className="my-2 font-serif text-xl">
                {x.title} {v.code !== 'standard' && v.name}
              </h3>
              <p className="text-sm leading-6">{x.short_description}</p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-bold">
                {t.days} gün · {tl(Number(t.total_price))}
                <span className="flex items-center gap-2 text-ld-petrol">
                  {tl(Math.round(daily * 100) / 100)} / gün <ArrowRight size={17} />
                </span>
              </div>
              {+budget > 0 && (
                <small>
                  {extra ? 'Günlük bütçenin ' + tl(Math.ceil(extra)) + ' üzerinde' : 'Bütçene uygun'}
                </small>
              )}
            </div>
          </a>
        ))}
        <p className="text-xs">
          Alerjen ve çapraz temas bilgisi için siparişten önce{' '}
          <a href="/iletisim" className="underline">
            ekibimize danış.
          </a>
        </p>
      </section>
    </div>
  )
}
export function Calculator() {
  const [sex, X] = useState(0),
    [age, A] = useState('30'),
    [weight, W] = useState('68'),
    [height, H] = useState('168'),
    [act, T] = useState(1.2)
  const kg = Number(weight.replace(',', '.')),
    n = Number(height.replace(',', '.')),
    cm = n < 3 ? n * 100 : n
  const rest = 10 * kg + 6.25 * cm - 5 * Number(age) + (sex ? 5 : -161),
    ok =
      Number.isInteger(+age) &&
      +age >= 19 &&
      +age <= 78 &&
      cm >= 100 &&
      cm <= 250 &&
      kg >= 30 &&
      kg <= 300 &&
      rest > 0
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <section className={card}>
        <h2 className="font-serif text-2xl">Temel bilgilerin</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 text-sm font-semibold">
          <label>
            Cinsiyet
            <select className={field} value={sex} onChange={(e) => X(+e.target.value)}>
              <option value={0}>Kadın</option>
              <option value={1}>Erkek</option>
            </select>
          </label>
          {(
            [
              ['Yaş', age, A],
              ['Kilo (kg)', weight, W],
              ['Boy (cm veya m)', height, H],
            ] as const
          ).map(([k, v, f]) => (
            <label key={k}>
              {k}
              <input
                className={field}
                inputMode="decimal"
                value={v}
                onChange={(e) => f(e.target.value)}
              />
            </label>
          ))}
        </div>
        <label className="mt-6 block text-sm font-bold">
          Hareket düzeyi
          <select className={field} value={act} onChange={(e) => T(+e.target.value)}>
            {['Çoğunlukla oturarak', 'Hafif hareketli', 'Orta hareketli', 'Aktif', 'Çok aktif'].map(
              (x, i) => (
                <option key={x} value={[1.2, 1.375, 1.55, 1.725, 1.9][i]}>
                  {x}
                </option>
              ),
            )}
          </select>
        </label>
        <p className="mt-6 text-xs leading-5 text-ld-muted">
          Ölçüler bu sayfada hesaplanır ve kaydedilmez. 19–78 yaş yetişkinler için genel tahmindir.
          Gebelik, emzirme veya özel sağlık durumlarında kişisel değerlendirme gerekir.
        </p>
      </section>
      <section className="rounded-3xl bg-ld-petrol-dark p-7 text-white sm:p-10" aria-live="polite">
        <h2 className="text-sm font-semibold text-ld-amber">Tahmini günlük enerji harcaman</h2>
        {ok ? (
          <>
            <p className="my-6 font-serif text-5xl">
              {Math.round(rest * act).toLocaleString('tr-TR')}{' '}
              <span className="text-lg">kcal / gün</span>
            </p>
            <div className="flex flex-wrap gap-4 border-y border-white/20 py-5 text-sm">
              <p>Dinlenme · {Math.round(rest)} kcal</p>
              <p>VKİ · {(kg / (cm / 100) ** 2).toFixed(1).replace('.', ',')} kg/m²</p>
            </div>
            <details className="mt-5 rounded-xl bg-white/10 p-4 text-xs leading-5">
              <summary className="cursor-pointer font-bold">Örnek makro dağılımını gör</summary>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {(
                  [
                    ['Protein', 25, 4],
                    ['Karbonhidrat', 47, 4],
                    ['Yağ', 28, 9],
                  ] as const
                ).map(([title, share, k]) => (
                  <div key={title}>
                    {title} · %{share}
                    <b className="block text-lg text-ld-amber">
                      {Math.round((rest * act * share) / 100 / k)} g
                    </b>
                  </div>
                ))}
              </div>
              <p className="mt-2">
                Bu örnek, toplam enerjinin sabit oranlarla bölünmesini gösterir. Kişisel hedef veya paket
                içeriği değildir.
              </p>
            </details>
            <p className="my-6 text-sm leading-6">
              <a className="underline" href="https://pubmed.ncbi.nlm.nih.gov/2305711/">
                Mifflin–St Jeor
              </a>{' '}
              denklemiyle hesaplanan dinlenme enerjisini seçtiğin aktivite katsayısıyla (
              {act.toLocaleString('tr-TR')}) çarpıyoruz. Sonuç kişisel bir diyet reçetesi değildir.
            </p>
            <a
              href="/paket-sihirbazi"
              className="inline-block rounded-xl bg-ld-amber px-5 py-3 font-bold text-ld-petrol-dark"
            >
              Paketimi bul →
            </a>
          </>
        ) : (
          <p className="my-6">Yaşı (19–78), boyu ve kiloyu kontrol et.</p>
        )}
      </section>
    </div>
  )
}
