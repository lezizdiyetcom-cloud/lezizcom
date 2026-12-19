'use client'
import { useState, useEffect } from 'react'
import { variants, choices, offered, money, type Catalog } from '@/lib/ld/engine'
import { plans, type Dates } from '@/lib/ld/calendar'
import { calculate, datesFor, phone } from './pricing12'
import { date, type Row } from './model'
export function Manual({ data, save, busy }: { data: Row; save: (v: Row) => void; busy: boolean }) {
  const c = data as Catalog & { cal: Dates }
  const [r, set] = useState<Row>({
    plan: 'every_day_sat_double',
    oid: 'LD' + crypto.randomUUID().replaceAll('-', ''),
    excluded: [],
    remove: [],
    extras: {},
  })
  const [hits, H] = useState<Row[]>([]),
    [info, I] = useState('')
  const digits = phone(r.phone || '')
  useEffect(() => {
    H([])
    I('')
    if (!/^5\d{9}$/.test(digits)) return
    const ctrl = new AbortController()
    const t = setTimeout(async () => {
      try {
        const res = await fetch('/api/admin', {
          method: 'POST',
          signal: ctrl.signal,
          headers: { 'x-ld-admin': '1', 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'lookup', r: { phone: digits } }),
        })
        if (!res.ok) throw Error()
        const rows = await res.json()
        if (!ctrl.signal.aborted) {
          H(rows)
          I(
            rows.length
              ? 'Mevcut üyeyi seç veya misafir olarak devam et.'
              : 'Üye bulunamadı. Misafir siparişi açılacak.',
          )
        }
      } catch {
        if (!ctrl.signal.aborted) I('Üye araması başarısız. SQL kurulumunu kontrol et.')
      }
    }, 300)
    return () => {
      clearTimeout(t)
      ctrl.abort()
    }
  }, [digits])
  const p = c.products.find((x) => x.slug === r.slug) || c.products[0]
  if (!p || !c.regions.length) return <p>Aktif ürün ve mahalle gerekli.</p>
  const vs = variants(p),
    v = vs.find((x) => x.code === r.variant) || vs[0]
  const districts = [...new Set(c.regions.map((x) => x.district))].sort((a, b) => a.localeCompare(b, 'tr'))
  const district = r.district || districts[0],
    zones = c.regions
      .filter((x) => x.district === district)
      .sort((a, b) => a.name.localeCompare(b.name, 'tr'))
  const selection = {
    slug: p.slug,
    variant: v.code,
    days: Number(r.days ?? v.tiers[0].days),
    region: Number(r.region || zones[0]?.id),
    calorie: Number(r.calorie ?? p.leziz_options.calories?.[0] ?? 0),
    quantity: 1,
    remove: r.remove,
    extras: r.extras,
    diet: r.diet || 'standard',
  }
  const custom = !v.tiers.some((t) => t.days === selection.days) || r.override
  let q: ReturnType<typeof calculate> | undefined, cal: ReturnType<typeof datesFor> | undefined
  try {
    cal = datesFor(
      c.cal,
      r.plan,
      p.leziz_options.start_weekday_iso === 1,
      r.excluded,
      selection.days,
      r.start,
    )
  } catch {}
  try {
    if (!custom || r.base) q = calculate(c, selection, custom ? r.base : undefined)
  } catch {}
  function change(k: string, value: any) {
    const reset: Row =
      k === 'slug'
        ? { variant: '', diet: 'standard', remove: [], extras: {}, calorie: null, customTitle: '' }
        : k === 'district'
          ? { region: null }
          : k === 'phone' && r.person
            ? {
                person: null,
                name: '',
                email: '',
                address: '',
                height: '',
                weight: '',
                age: '',
                note: '',
                courier: '',
                region: null,
                district: null,
              }
            : {}
    if (['slug', 'variant'].includes(k)) Object.assign(reset, { days: null, override: false, base: '' })
    set({ ...r, ...reset, [k]: value })
  }
  function input(k: string, title: string, required = false, type = 'text', max?: number) {
    return (
      <label>
        {title}
        {required ? ' *' : ''}
        <input
          required={required}
          type={type}
          min={type === 'number' ? 0 : undefined}
          max={max}
          step={type === 'number' ? (k === 'height' || k === 'age' ? 1 : 0.01) : undefined}
          value={r[k] ?? ''}
          onChange={(e) => change(k, e.target.value)}
        />
      </label>
    )
  }
  function select(k: string, label: string, value: any, pairs: any[][]) {
    return (
      <label>
        {label}
        <select value={value} onChange={(e) => change(k, e.target.value)}>
          {pairs.map(([a, b]) => (
            <option key={a} value={a}>
              {b}
            </option>
          ))}
        </select>
      </label>
    )
  }
  function toggle(k: string, key: any, label: string) {
    const on = r[k].includes(key)
    return (
      <button
        type="button"
        key={key}
        aria-pressed={on}
        className={on ? 'green' : ''}
        onClick={() => change(k, on ? r[k].filter((x: any) => x !== key) : [...r[k], key])}
      >
        {label}
      </button>
    )
  }
  const due = q ? q.total - Math.round(Number(r.paid || 0) * 100) : 0
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (q && cal && due >= 0)
          save({
            ...r,
            phone: '0' + digits,
            selection,
            start: cal.start,
            total: q.total,
            base: custom ? r.base : '',
          })
      }}
    >
      <section className="ld12-box">
        <h3>01　Müşteri ve teslimat adresi</h3>
        <div className="ad-grid">
          {input('phone', 'Telefon', true, 'tel')}
          {input('name', 'Ad soyad', true)}
          {info && (
            <div className="ad-wide">
              {r.person ? 'Üye hesabı seçildi.' : info}
              <div className="ad-options">
                {hits.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    className={h.id === r.person ? 'green' : ''}
                    onClick={() => {
                      const region = c.regions.find((x) => x.id === h.neighborhood_id)
                      set({
                        ...r,
                        person: h.id,
                        name: h.full_name,
                        email: h.email,
                        address: h.full_address,
                        height: h.height_cm,
                        weight: h.weight_kg,
                        age: h.age,
                        note: h.allergies,
                        courier: h.courier_note,
                        district: region?.district,
                        region: region?.id,
                      })
                    }}
                  >
                    {h.full_name} · {h.email}
                  </button>
                ))}
                {r.person && (
                  <button type="button" onClick={() => change('phone', r.phone)}>
                    Üyeyi kaldır
                  </button>
                )}
              </div>
            </div>
          )}
          {input('email', 'E-posta', false, 'email')}
          {input('age', 'Yaş', false, 'number', 125)}
          {input('height', 'Boy (cm)', false, 'number', 260)}
          {input('weight', 'Kilo (kg)', false, 'number', 500)}
          {select(
            'district',
            'İlçe',
            district,
            districts.map((d) => [d, d]),
          )}
          {select(
            'region',
            'Mahalle',
            selection.region,
            zones.map((z) => [z.id, z.name]),
          )}
          <div className="ad-wide">{input('address', 'Açık adres', true)}</div>
          <div className="ad-wide">{input('courier', 'Kurye notu')}</div>
        </div>
      </section>
      <section className="ld12-box mint">
        <h3>02　Paket ve kişiselleştirme</h3>
        <div className="ad-grid">
          {select(
            'slug',
            'Paket',
            p.slug,
            c.products.map((x) => [x.slug, x.title]),
          )}
          {select(
            'variant',
            'Menü',
            v.code,
            vs.map((x) => [x.code, x.name]),
          )}
          <label>
            Gün sayısı
            <input
              type="number"
              min="1"
              max="365"
              required
              value={r.days ?? selection.days}
              onChange={(e) => change('days', e.target.value)}
            />
          </label>
          {select(
            'calorie',
            'Kalori',
            selection.calorie,
            (p.leziz_options.calories?.length ? p.leziz_options.calories : [0]).map((x) => [
              x,
              x || 'Sabit menü',
            ]),
          )}
          <div className="ad-options ad-wide">
            {v.tiers.map((t) => (
              <button
                key={t.days}
                type="button"
                className={t.days === selection.days ? 'green' : ''}
                onClick={() => set({ ...r, days: t.days, override: false, base: '' })}
              >
                {t.days} gün · {money(t.total_price * 100)}
              </button>
            ))}
          </div>
          <label className="ad-check ad-wide">
            <input
              type="checkbox"
              checked={!!custom}
              disabled={!v.tiers.some((t) => t.days === selection.days)}
              onChange={(e) => change('override', e.target.checked)}
            />
            Özel menü veya anlaşmalı fiyat
          </label>
          {custom && (
            <>
              {input('base', 'Özel paket bedeli (ekler hariç TL)', true, 'number')}
              {input('customTitle', 'Özel menü adı')}
              <div className="ad-wide">{input('reason', 'Fiyat açıklaması', true)}</div>
            </>
          )}
          {select(
            'diet',
            'Beslenme tercihi',
            selection.diet,
            choices(p).diet.map((x) => [x.key, x.label + (x.price ? ' +' + x.price + ' TL/gün' : '')]),
          )}
          {choices(p).meals.length > 0 && (
            <div>
              Öğün çıkar
              <div className="ad-options">
                {choices(p).meals.map((m) => toggle('remove', m.key, m.label + ' −' + m.price))}
              </div>
            </div>
          )}
          {c.addons
            .filter((a) => offered(p, a))
            .map((a) => (
              <label key={a.id}>
                {a.title} · {money(a.price * 100)} / adet
                <input
                  type="number"
                  min={0}
                  max={99}
                  value={r.extras[a.id] ?? ''}
                  placeholder="0"
                  onChange={(e) => {
                    const next = { ...r.extras }
                    if (+e.target.value) next[a.id] = +e.target.value
                    else delete next[a.id]
                    change('extras', next)
                  }}
                />
              </label>
            ))}
        </div>
      </section>
      <section className="ld12-box">
        <h3>03　Takvim ve notlar</h3>
        <div className="ad-grid">
          {select('plan', 'Teslimat planı', r.plan, Object.entries(plans))}
          {select(
            'start',
            'Başlangıç',
            cal?.start || '',
            (cal?.possible || []).map((d) => [d, date(d)]),
          )}
          <div className="ad-wide">
            Teslimat yapılmayacak günler
            <div className="ad-options">
              {['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'].map((s, i) => toggle('excluded', i + 1, s))}
            </div>
          </div>
          {cal ? (
            <div className="ad-wide">
              {date(cal.start)} – {date(cal.end)} · {cal.deliveries.length} sevkiyat
              <div className="ad-tiers">
                {cal.deliveries.slice(0, 14).map((d) => (
                  <span key={d.date}>
                    {date(d.date)} × {d.count}
                  </span>
                ))}
                {cal.deliveries.length > 14 ? '…' : ''}
              </div>
            </div>
          ) : (
            <p role="alert">Teslimat planını veya süreyi değiştir.</p>
          )}
          {input('note', 'Mutfak / alerjen')}
          {input('dietNote', 'Diyetisyen notu')}
          {input('private', 'Özel iç not')}
          {input('paid', 'Tahsil edilen havale (TL)', false, 'number', q ? q.total / 100 : undefined)}
        </div>
        {q ? (
          <p>
            Paket {money(q.base)} · Tercihler {money(q.custom - q.discount)} · Ekler {money(q.extra)} ·
            Teslimat {money(q.delivery)}
          </p>
        ) : (
          <p role="alert">Fiyatı ve öğün seçimini kontrol et.</p>
        )}
        <p>
          {due > 0
            ? 'Havale tamamlandığında sevkiyat başlar.'
            : due < 0
              ? 'Tahsilat toplamı aşamaz.'
              : 'Tam ödeme ile sevkiyat başlar.'}
        </p>
      </section>
      <div className="ad-save">
        <strong>{q ? 'Toplam ' + money(q.total) + ' · Bakiye ' + money(due) : '—'}</strong>
        <button className="green" disabled={!q || !cal || busy || due < 0 || !/^5\d{9}$/.test(digits)}>
          Sipariş oluştur
        </button>
      </div>
    </form>
  )
}
