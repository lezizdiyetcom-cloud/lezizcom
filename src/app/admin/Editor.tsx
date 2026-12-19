'use client'
import { useState } from 'react'
import { fields, labels, tl, type Row, date } from './model'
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
  const [scope, setScope] = useState('note'),
    [amount, changeAmount] = useState(''),
    [why, W] = useState('')
  const [memo, M] = useState(''),
    [sum, B] = useState('')
  const eligible: Row[] =
    r.deliveries?.filter(
      (x: Row) => x.delivery_date >= r.first && ['scheduled', 'pending_payment'].includes(x.status),
    ) || []
  const selected: string[] = r.addressDates || []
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
            {r.payment_method === 'eft' && r.status === 'pending_payment' && !Number(r.balance_due) && (
              <button type="button" disabled={busy} onClick={() => act('eft', r)}>
                Havaleyi onayla
              </button>
            )}
          </div>
          {r.payment_method === 'eft' && r.status === 'pending_payment' && Number(r.balance_due) > 0 && (
            <div className="ad-summary">
              <b>Kalan havale · {tl(r.balance_due)}</b>
              <div className="ad-line">
                <label>
                  Gelen tutar (TL)
                  <input
                    type="number"
                    min="0.01"
                    step=".01"
                    max={r.balance_due}
                    value={sum}
                    onChange={(e) => B(e.target.value)}
                  />
                </label>
                <button type="button" onClick={() => B(String(r.balance_due))}>
                  Tüm bakiye
                </button>
                <button
                  type="button"
                  className="green"
                  disabled={busy || !(Number(sum) > 0 && Number(sum) <= r.balance_due)}
                  onClick={() =>
                    act('collect', {
                      id: r.id,
                      token: crypto.randomUUID(),
                      amount: sum,
                      expected: r.balance_due,
                    })
                  }
                >
                  Tahsilatı kaydet
                </button>
              </div>
              <p>Yalnız tek siparişli havale. Tam tahsilat sonrası teslimatlar başlar.</p>
            </div>
          )}
          {r.manualOrder &&
            r.status === 'pending_payment' &&
            Number(r.balance_due) === Number(r.grand_total) && (
              <details className="ad-summary">
                <summary>Ödeme öncesi tutar düzeltme veya iptal</summary>
                <p>Ek ürün ve teslimat aynı kalır. Fark paket bedeline yansır. Bu işlem ayrı kaydedilir.</p>
                <label>
                  Gerekçe
                  <input value={why} maxLength={500} onChange={(e) => W(e.target.value)} />
                </label>
                <label>
                  Yeni toplam (TL)
                  <input
                    type="number"
                    min="0.01"
                    step=".01"
                    value={amount}
                    onChange={(e) => changeAmount(e.target.value)}
                  />
                </label>
                <button
                  type="button"
                  disabled={busy || why.trim().length < 3 || !(+amount > r.grand_total - r.package_subtotal)}
                  onClick={() =>
                    act('reprice', {
                      id: r.id,
                      token: crypto.randomUUID(),
                      expected: r.grand_total,
                      memo: why,
                      amount,
                    })
                  }
                >
                  Tutarı düzelt
                </button>
                <button
                  type="button"
                  disabled={busy || why.trim().length < 3}
                  onClick={() =>
                    act('cancel', {
                      id: r.id,
                      token: crypto.randomUUID(),
                      expected: r.grand_total,
                      memo: why,
                    })
                  }
                >
                  Siparişi iptal et
                </button>
              </details>
            )}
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
          {eligible.length > 0 && (
            <details className="ad-summary">
              <summary>Güne özel adres · Aynı mahalle içinde</summary>
              <p>Bir veya daha fazla sevkiyat seç. Cumartesi çift paket aynı adrese gider.</p>
              <button
                type="button"
                onClick={() =>
                  set({
                    ...r,
                    addressDates: eligible
                      .filter((x) => new Date(x.delivery_date).getUTCDay() === 6)
                      .map((x) => x.delivery_date),
                  })
                }
              >
                Cumartesileri seç
              </button>
              <button type="button" onClick={() => set({ ...r, addressDates: [] })}>
                Seçimi temizle
              </button>
              {eligible.map((x) => (
                <label key={x.id} className="ad-check">
                  <input
                    type="checkbox"
                    checked={selected.includes(x.delivery_date)}
                    onChange={(e) =>
                      set({
                        ...r,
                        addressDates: e.target.checked
                          ? [...selected, x.delivery_date]
                          : selected.filter((d) => d !== x.delivery_date),
                      })
                    }
                  />
                  {date(x.delivery_date)} · {String(r.temp_address_changes?.[x.delivery_date] || 'Ana adres')}{' '}
                  {r.temp_address_notes?.[x.delivery_date]}
                </label>
              ))}
              {selected.length > 0 && (
                <>
                  <label className="ad-check">
                    <input
                      type="checkbox"
                      checked={!!r.clearAddress}
                      onChange={(e) => set({ ...r, clearAddress: e.target.checked })}
                    />
                    Bu günlerde ana adrese dön
                  </label>
                  {!r.clearAddress && (
                    <>
                      <label>
                        Geçici açık adres
                        <input
                          required
                          minLength={8}
                          value={r.tempAddress || ''}
                          onChange={(e) => set({ ...r, tempAddress: e.target.value })}
                        />
                      </label>
                      <label>
                        O güne özel kurye notu
                        <input
                          value={r.tempNote || ''}
                          onChange={(e) => set({ ...r, tempNote: e.target.value })}
                        />
                      </label>
                    </>
                  )}
                </>
              )}
            </details>
          )}
          <details className="ad-summary">
            <summary>Mesajlar, iç notlar ve tahsilat geçmişi ({r.history?.length || 0})</summary>
            {r.history?.map((h: Row) => (
              <p key={h.id}>
                {new Date(h.created_at).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' })} ·{' '}
                {
                  (
                    {
                      note: 'İç not',
                      manual: 'Manuel sipariş',
                      customer: 'Üye mesajı',
                      cancel: 'İptal',
                      reprice: 'Yeni toplam',
                      collect: 'Havale',
                    } as Row
                  )[h.kind]
                }{' '}
                {h.amount != null && tl(h.amount)} {h.content}
              </p>
            ))}
            <label>
              Not türü
              <select value={scope} onChange={(e) => setScope(e.target.value)}>
                <option value="note">İç not · yalnız yönetici</option>
                {r.user_id && <option value="customer">Üye hesabında göster</option>}
              </select>
            </label>
            <label>
              {scope === 'note' ? 'Yeni iç not' : 'Üyenin göreceği mesaj'}
              <input value={memo} maxLength={1500} onChange={(e) => M(e.target.value)} />
            </label>
            <button
              type="button"
              disabled={busy || !memo.trim()}
              onClick={() => act(scope, { id: r.id, token: crypto.randomUUID(), memo })}
            >
              {scope === 'note' ? 'Yalnız notu kaydet' : 'Hesapta yayımla'}
            </button>
            <p>Not ve tahsilat işlemleri ayrı kaydedilir. Önce diğer form değişikliklerini kaydet.</p>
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
