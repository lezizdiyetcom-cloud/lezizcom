'use client'
import { useState } from 'react'
import { fields, labels, tl, type Row, date } from './model'
import { variants, choices, quote, money } from '@/lib/ld/engine'
import { plans, starts, schedule, type Plan } from '@/lib/ld/calendar'
export function Editor({
  k,
  initial,
  save,
  act,
  options,
  busy,
}: {
  k: string
  initial: Row
  save: (x: Row) => void
  act: (s: string, x: Row) => void
  options: Row[]
  busy: boolean
}) {
  const [r, set] = useState(initial)
  const [notice, setNotice] = useState('')
  function field(key: string, spec: string, value: any, change: (x: any) => void) {
    const [label, t = 'text'] = spec.split('|'),
      type = t.replace('!', ''),
      required = t.endsWith('!')
    const input = { required, value: value ?? '', onChange: (e: any) => change(e.target.value) }
    function series(
      items: any[],
      render: (x: any, edit: (item: any) => void, i: number) => React.ReactNode,
      add: any,
      title: string,
    ) {
      return (
        <div className="ad-list">
          {items.map((v, i) => (
            <div className="ad-line" key={i}>
              {render(v, (y) => change(items.map((a, j) => (i === j ? y : a))), i)}
              <button
                type="button"
                aria-label="Satırı kaldır"
                onClick={() => change(items.filter((_, j) => j !== i))}
              >
                ×
              </button>
            </div>
          ))}
          <button type="button" onClick={() => change([...items, add])}>
            ＋ {title}
          </button>
        </div>
      )
    }
    const wide = ['tiers', 'area', 'grid', 'body', 'ids', 'fees', 'menu'].includes(type)
    const arr = Array.isArray(value) ? value : []
    return (
      <div key={key} className={wide ? 'ad-wide' : ''}>
        <span className="ad-label">
          {label}
          {required ? ' *' : ''}
        </span>
        {type === 'bool' ? (
          <label className="ad-check">
            <input type="checkbox" checked={!!value} onChange={(e) => change(e.target.checked)} />
            {value ? 'Evet' : 'Hayır'}
          </label>
        ) : type === 'district' ? (
          <select {...input}>
            <option value="">İlçe seç</option>
            {options.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        ) : type === 'ids' ? (
          <div className="ad-options">
            {options.map((x) => (
              <label key={x.id}>
                <input
                  type="checkbox"
                  checked={arr.includes(x.id)}
                  onChange={(e) => change(e.target.checked ? [...arr, x.id] : arr.filter((y) => y !== x.id))}
                />
                {x.title}
              </label>
            ))}
          </div>
        ) : type === 'area' ? (
          <textarea rows={3} {...input} />
        ) : type === 'tiers' ? (
          series(
            arr,
            (v, edit) => (
              <>
                <label>
                  Gün
                  <input
                    required
                    type="number"
                    min={1}
                    max={365}
                    value={v.days}
                    onChange={(e) => edit({ ...v, days: +e.target.value })}
                  />
                </label>
                <label>
                  Toplam TL
                  <input
                    required
                    type="number"
                    step=".01"
                    min=".01"
                    value={v.total_price}
                    onChange={(e) => edit({ ...v, total_price: +e.target.value })}
                  />
                </label>
                <b>{tl(v.total_price / v.days)} / gün</b>
              </>
            ),
            { days: 1, total_price: 0 },
            'Süre ekle',
          )
        ) : type === 'fees' ? (
          <>
            <div className="ad-line">
              {Object.keys(value || {}).map((d) => (
                <label key={d}>
                  {d} gün
                  <input
                    type="number"
                    step=".01"
                    min={0}
                    value={value[d] ?? ''}
                    onChange={(e) => change({ ...value, [d]: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      let a = { ...value }
                      delete a[d]
                      change(a)
                    }}
                  >
                    Kaldır
                  </button>
                </label>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                const d = prompt('Gün sayısı')
                if (d && /^[1-9]\d*$/.test(d) && !Object.hasOwn(value || {}, d)) change({ ...value, [d]: 0 })
              }}
            >
              ＋ Süre ekle
            </button>
          </>
        ) : type === 'menu' ? (
          series(
            arr,
            (v, edit) => (
              <div>
                <input
                  placeholder="Gün"
                  value={v.day}
                  onChange={(e) => edit({ ...v, day: e.target.value })}
                />
                {(v.meals || []).map((m: Row, j: number) => (
                  <div key={j} className="ad-line">
                    {['title', 'desc', 'kcal'].map((a, h) => (
                      <input
                        key={a}
                        placeholder={['Öğün', 'İçerik', 'kcal'][h]}
                        value={m[a] ?? ''}
                        onChange={(e) =>
                          edit({
                            ...v,
                            meals: v.meals.map((n: Row, i: number) =>
                              j === i ? { ...m, [a]: e.target.value } : n,
                            ),
                          })
                        }
                      />
                    ))}
                    <button
                      type="button"
                      onClick={() => edit({ ...v, meals: v.meals.filter((_: any, i: number) => i !== j) })}
                    >
                      ×
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => edit({ ...v, meals: [...v.meals, { title: '', desc: '', kcal: '' }] })}
                >
                  ＋ Öğün
                </button>
              </div>
            ),
            { day: '', meals: [] },
            'Gün ekle',
          )
        ) : type === 'body' ? (
          <>
            {arr.map((x, i) => (
              <textarea
                key={i}
                required
                rows={i % 2 ? 5 : 1}
                placeholder={i % 2 ? 'Paragraf' : 'Ara başlık'}
                value={x}
                onChange={(e) => change(arr.map((v, j) => (i === j ? e.target.value : v)))}
              />
            ))}
            <button type="button" onClick={() => change([...arr, '', ''])}>
              ＋ Bölüm
            </button>
            {arr.length > 2 && (
              <button type="button" onClick={() => change(arr.slice(0, -2))}>
                Son bölümü kaldır
              </button>
            )}
          </>
        ) : type === 'grid' ? (
          <textarea
            placeholder="Her gün ayrı satır, sütunları | ile ayır"
            rows={9}
            value={
              typeof value === 'string'
                ? value
                : arr.map((x) => (Array.isArray(x) ? x.join('|') : JSON.stringify(x))).join('\n')
            }
            onChange={(e) => change(e.target.value)}
          />
        ) : type === 'nums' || type === 'tags' ? (
          <input
            {...input}
            placeholder="Virgülle ayır"
            value={Array.isArray(value) ? value.join(', ') : value || ''}
          />
        ) : type === 'time' ? (
          <input
            type="datetime-local"
            value={value ? new Date(Date.parse(value) + 10800000).toISOString().slice(0, 16) : ''}
            onChange={(e) => change(e.target.value ? e.target.value + ':00+03:00' : null)}
          />
        ) : type.includes(',') ? (
          <select {...input}>
            {type.split(',').map((x) => (
              <option key={x} value={x}>
                {labels[x] || x}
              </option>
            ))}
          </select>
        ) : (
          <input
            {...input}
            disabled={!!r.id && key === 'slug'}
            type={['int', 'num'].includes(type) ? 'number' : type === 'date' ? 'date' : 'text'}
            step={type === 'num' ? '.01' : '1'}
            min={0}
          />
        )}
      </div>
    )
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        const a = { ...r }
        for (const [key, spec] of Object.entries(fields[k])) {
          if (typeof a[key] === 'string' && /\|(tags|nums)/.test(spec)) {
            a[key] = a[key]
              .split(',')
              .map((s: string) => s.trim())
              .filter(Boolean)
            if (spec.includes('nums')) a[key] = a[key].map(Number)
          }
        }
        if (k === 'weekly_menus' && typeof a.rows === 'string')
          a.rows = a.rows
            .trim()
            .split('\n')
            .map((x: string) => x.split('|').map((s) => s.trim()))
        save(a)
      }}
    >
      {k === 'orders' && (
        <>
          <div className="ad-summary">
            <strong>
              {r.customer_name} · {r.customer_phone}
            </strong>
            <p>
              {r.customer_email} · {r.district_name} / {r.neighborhood_name}
            </p>
            <h3>
              {r.package_title} · {r.duration_days} gün
            </h3>
            {date(r.start_date)} – {date(r.estimated_end_date)}
            <p>{r.order_note}</p>
            <p>
              {r.height_cm || '—'} cm · {r.weight_kg || '—'} kg · Yaş {r.age || '—'} ·{' '}
              {r.invoice_type === 'corporate' ? 'Kurumsal' : 'Bireysel'} fatura
            </p>
            <p>
              Paket {tl(r.package_subtotal)} · Teslimat {tl(r.logistics_fee_total)} · Ekler{' '}
              {tl(r.addons_total)} · İndirim {tl(r.discount_total)}
            </p>
            <b>
              {tl(r.grand_total)} · {labels[r.payment_method]} · {labels[r.payment_status]}
            </b>
            {r.payment_method === 'eft' && r.status === 'pending_payment' && (
              <button type="button" disabled={busy} onClick={() => act('eft', r)}>
                Havaleyi onayla
              </button>
            )}
          </div>
          <details open>
            <summary>Teslimat takvimi · {r.deliveries.length} kayıt</summary>
            <p>Seçilen sevkiyatın tüm paketleri dönem sonunda telafi edilir.</p>
            <div className="ad-dates">
              {r.deliveries.map((x: Row) => (
                <button
                  type="button"
                  key={x.id}
                  disabled={
                    busy || r.status !== 'active' || x.status !== 'scheduled' || x.delivery_date < r.first
                  }
                  onClick={() => act('freeze', x)}
                >
                  {date(x.delivery_date)} · {x.package_quantity} paket
                  <br />
                  {x.status === 'scheduled' && x.delivery_date >= r.first
                    ? 'Dondur'
                    : labels[x.status] || x.status}
                </button>
              ))}
            </div>
          </details>
        </>
      )}
      {r.message && (
        <div className="ad-summary">
          <b>{r.full_name}</b>
          <p>
            {r.phone} · {r.email}
          </p>
          <p>{r.message}</p>
        </div>
      )}
      {k === 'weekly_menus' && (
        <div className="ad-summary">
          <label>
            Word menüsünden ilk tabloyu aktar (.docx)
            <input
              type="file"
              accept=".docx"
              onChange={async (e) => {
                const file = e.target.files?.[0]
                if (!file) return
                setNotice('Okunuyor…')
                try {
                  const { readMenu } = await import('./office')
                  const menu = await readMenu(file)
                  set((old: Row) => ({ ...old, ...menu }))
                  setNotice(menu.rows.length + ' satır aktarıldı. Kaydetmeden önce sütunları kontrol et.')
                } catch {
                  setNotice(
                    'İlk tablo okunamadı. Başlık satırı içeren, eşit sütunlu ve 6 MB altı bir Word dosyası seç.',
                  )
                }
              }}
            />
          </label>
          <p>{notice}</p>
        </div>
      )}
      <div className="ad-grid">
        {Object.entries(fields[k])
          .filter(([key]) => key !== 'custom_duration_prices' || !r.leziz_options?.office_variants?.length)
          .map(([key, spec]) => field(key, spec, r[key], (x) => set({ ...r, [key]: x })))}
        {k === 'packages' &&
          r.leziz_options?.office_variants?.map((v: Row, i: number) =>
            field('ofis' + i, v.name + '|tiers', v.tiers, (t) =>
              set({
                ...r,
                leziz_options: {
                  ...r.leziz_options,
                  office_variants: r.leziz_options.office_variants.map((y: Row, j: number) =>
                    i === j ? { ...v, tiers: t } : y,
                  ),
                },
              }),
            ),
          )}
      </div>
      <div className="ad-save">
        {k === 'calendar_blocks' && r.id && (
          <button type="button" disabled={busy} onClick={() => act('open', r)}>
            Günü yeniden aç
          </button>
        )}
        <button className="green" disabled={busy}>
          {busy ? 'Kaydediliyor…' : 'Değişiklikleri kaydet'}
        </button>
      </div>
    </form>
  )
}
export function Manual({ data, save, busy }: { data: Row; save: (r: Row) => void; busy: boolean }) {
  const [r, set] = useState<Row>({
    plan: 'every_day_sat_double',
    oid: 'LD' + crypto.randomUUID().replaceAll('-', ''),
  })
  const p = data.products.find((x: Row) => x.slug === r.slug) || data.products[0]
  if (!p || !data.regions.length) return <p>Aktif ürün ve mahalle gerekli.</p>
  const vs = variants(p),
    v = vs.find((x) => x.code === r.variant) || vs[0],
    ds = starts(data.cal, r.plan as Plan, p.leziz_options.start_weekday_iso === 1)
  const selection = {
    slug: p.slug,
    variant: v.code,
    days: Number(r.days || v.tiers[0].days),
    region: Number(r.region || data.regions[0].id),
    calorie: Number(r.calorie ?? p.leziz_options.calories?.[0] ?? 0),
    quantity: 1,
    remove: [],
    extras: {},
    diet: r.diet || 'standard',
  }
  let q: ReturnType<typeof quote> | undefined
  try {
    q = quote(data as any, selection)
  } catch {}
  const start = ds.includes(r.start) ? r.start : ds[0],
    end = start ? schedule(start, r.plan, selection.days, 1, data.cal.closed).end : ''
  function select(key: string, label: string, value: any, pairs: any[][]) {
    return (
      <label>
        {label}
        <select
          value={value}
          onChange={(e) =>
            set({
              ...r,
              [key]: e.target.value,
              ...(key === 'slug' ? { variant: '', calorie: null, diet: 'standard' } : {}),
              ...(['variant', 'slug'].includes(key) ? { days: 0 } : {}),
            })
          }
        >
          {pairs.map(([a, b]) => (
            <option key={a} value={a}>
              {b}
            </option>
          ))}
        </select>
      </label>
    )
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (q && start) save({ ...r, selection, start, total: q.total })
      }}
    >
      <p>Tek kişilik misafir siparişi · Bireysel · Havale bekliyor</p>
      <div className="ad-grid">
        {Object.entries({
          name: 'Ad soyad',
          phone: 'Telefon (05XXXXXXXXX)',
          email: 'E-posta (isteğe bağlı)',
          address: 'Açık adres',
          note: 'Mutfak ve alerjen notu',
        }).map(([a, b]) => (
          <label key={a}>
            {b}
            <input
              type={a === 'email' ? 'email' : 'text'}
              required={!['email', 'note'].includes(a)}
              onChange={(e) => set({ ...r, [a]: e.target.value })}
            />
          </label>
        ))}
        {select(
          'region',
          'Mahalle',
          selection.region,
          data.regions.map((x: Row) => [x.id, x.district + ' / ' + x.name]),
        )}
        {select(
          'slug',
          'Paket',
          p.slug,
          data.products.map((x: Row) => [x.slug, x.title]),
        )}
        {select(
          'variant',
          'Menü',
          v.code,
          vs.map((x) => [x.code, x.name]),
        )}
        {select(
          'days',
          'Süre',
          selection.days,
          v.tiers.map((x) => [x.days, x.days + ' gün']),
        )}
        {select(
          'diet',
          'Tercih',
          selection.diet,
          choices(p).diet.map((x) => [x.key, x.label]),
        )}
        {select(
          'calorie',
          'Kalori',
          selection.calorie,
          (p.leziz_options.calories?.length ? p.leziz_options.calories : [0]).map((x: number) => [
            x,
            x || 'Diyetisyen',
          ]),
        )}
        {select('plan', 'Teslimat', r.plan, Object.entries(plans))}
        {select(
          'start',
          'Başlangıç',
          start,
          ds.map((x) => [x, date(x)]),
        )}
      </div>
      <div className="ad-save">
        <b>
          {date(start)} – {date(end)} · {q ? money(q.total) : 'Seçimi kontrol et'}
        </b>
        <button className="green" disabled={!start || !q || busy}>
          Sipariş oluştur
        </button>
      </div>
    </form>
  )
}
