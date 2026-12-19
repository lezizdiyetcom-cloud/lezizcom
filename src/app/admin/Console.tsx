'use client'
import { excel } from './office'
import { useState, useEffect, useRef } from 'react'
import {
  LayoutDashboard,
  ShoppingBag,
  UsersRound,
  Truck,
  CalendarDays,
  CalendarOff,
  Map,
  MapPin,
  Package,
  PlusCircle,
  Ticket,
  Users,
  Mail,
  Inbox,
  Send,
  GalleryHorizontal,
  Handshake,
  MessageCircleQuestion,
  BookOpen,
  History,
  Activity,
  RefreshCw,
  ArrowUpRight,
  LogOut,
  Menu,
  Search,
  Wallet,
  Clock,
  ChevronRight,
  Star,
  X,
  Plus,
  Download,
  Printer,
  ShieldCheck,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { sections, fields, labels, date, tl, today, type Row } from './model'
import { plus, earliest } from '@/lib/ld/calendar'
import './panel12.css'
import { Manual } from './Manual'
import { Editor } from './Editor'
const icons = [
  LayoutDashboard,
  ShoppingBag,
  UsersRound,
  Truck,
  CalendarDays,
  CalendarOff,
  Map,
  MapPin,
  Package,
  PlusCircle,
  Ticket,
  Users,
  Mail,
  Inbox,
  Send,
  GalleryHorizontal,
  Handshake,
  MessageCircleQuestion,
  BookOpen,
  History,
  Activity,
]
const groups: Row = {
  0: 'Operasyon',
  5: 'Planlama',
  8: 'Satış',
  11: 'Müşteri ilişkileri',
  15: 'Web sitesi',
  19: 'Kayıtlar',
}
async function api(body: Row) {
  const res = await fetch('/api/admin', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-ld-admin': '1' },
    body: JSON.stringify(body),
  })
  if (res.status === 403) {
    location.reload()
    throw Error('Oturum sona erdi.')
  }
  if (!res.headers.get('content-type')?.includes('json')) throw Error('Sunucu yanıt vermedi.')
  const a = await res.json()
  if (!res.ok) throw Error(a.error)
  return a
}
const list = (k: string, day?: string) => api({ k, action: 'list', day })
const name = (x: Row) =>
  x.title ||
  x.name ||
  x.question ||
  x.program_label ||
  x.full_name ||
  x.code ||
  x.reason ||
  x.email ||
  x.action ||
  x.path ||
  '—'
function dispatch(x: Row) {
  const o = x.orders
  const address = o.temp_address_changes?.[x.delivery_date]
  return [
    o.district_name,
    o.neighborhood_name,
    o.customer_name,
    o.customer_phone,
    typeof address === 'string' ? address : o.full_address,
    o.package_title,
    x.package_quantity,
    o.temp_address_notes?.[x.delivery_date] || x.courier_note || o.courier_note || '',
    o.order_number,
    labels[x.status] || x.status,
  ]
}
function download(rows: Row[], day: string) {
  return excel(
    'Leziz-Sevkiyat-' + day,
    [
      ['İlçe', 'Mahalle', 'Ad soyad', 'Telefon', 'Adres', 'Paket', 'Adet', 'Kurye notu', 'Sipariş', 'Durum'],
      ...rows.map(dispatch),
    ],
    [17, 24, 24, 19, 60, 34, 9, 36, 15, 16],
  )
}
export default function Console({ email, configured }: { email: string; configured: boolean }) {
  const [k, K] = useState('home'),
    [day, D] = useState(today()),
    [rows, R] = useState<Row[]>([]),
    [more, M] = useState<Row[]>([]),
    [count, C] = useState(0),
    [query, Q] = useState(''),
    [quick, Z] = useState(''),
    [sort, S] = useState('new'),
    [limit, Y] = useState(25),
    [filter, F] = useState(''),
    [page, P] = useState(0),
    [open, O] = useState(false),
    [busy, B] = useState(false),
    [loading, L] = useState(true),
    [message, N] = useState(''),
    [err, E] = useState(''),
    [modal, A] = useState<Row | null>(null),
    [options, T] = useState<Row[]>([]),
    [refresh, U] = useState(0)
  const ref = useRef(0),
    box = useRef<HTMLDialogElement>(null)
  function go(s: string, f = '') {
    K(s)
    Z('')
    S('new')
    Y(25)
    Q('')
    F(f === 'soon' ? '' : f)
    Z(f === 'soon' ? 'soon' : '')
    P(0)
    O(false)
    A(null)
    N('')
    E('')
    R([])
    M([])
    L(true)
    U((x) => x + 1)
  }
  const home = k === 'home',
    orders = home || k === 'orders' || k === 'members',
    ship = k === 'dispatch'
  useEffect(() => {
    if (!email) return
    const key = ++ref.current
    L(true)
    E('')
    P(0)
    Promise.all([
      list(k === 'members' ? k : orders ? 'orders' : k, day),
      home ? list('dispatch', today()) : k === 'neighborhoods' ? list('districts') : [],
      home ? api({ action: 'count' }) : 0,
    ])
      .then(([a, b, c]) => {
        if (ref.current !== key) return
        R(
          ship
            ? a.sort((x: Row, y: Row) =>
                String(x.orders.district_name).localeCompare(y.orders.district_name, 'tr'),
              )
            : a,
        )
        M(b)
        C(c)
      })
      .catch((e) => {
        if (key === ref.current) {
          R([])
          E(e.message)
        }
      })
      .finally(() => {
        if (key === ref.current) L(false)
      })
  }, [k, day, email, refresh])
  useEffect(() => {
    if (modal) box.current?.showModal()
  }, [modal])
  async function run(fn: () => Promise<void>) {
    if (busy) return
    B(true)
    E('')
    N('')
    try {
      await fn()
    } catch (e) {
      E(e instanceof Error ? e.message : 'İşlem yapılamadı.')
    } finally {
      B(false)
    }
  }
  async function logout() {
    await createClient().auth.signOut({ scope: 'local' })
    location.replace('/admin')
  }
  if (!email)
    return (
      <main className="ld-admin ad-login">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const f = new FormData(e.currentTarget)
            run(async () => {
              const c = createClient()
              const { error } = await c.auth.signInWithPassword({
                email: String(f.get('email')),
                password: String(f.get('password')),
              })
              if (error) throw Error('E-posta veya parola hatalı.')
              const res = await fetch('/api/admin', {
                method: 'POST',
                headers: { 'content-type': 'application/json', 'x-ld-admin': '1' },
                body: '{"action":"who"}',
              })
              if (!res.ok) {
                await c.auth.signOut({ scope: 'local' })
                throw Error('Yönetici yetkisi bulunamadı.')
              }
              location.reload()
            })
          }}
        >
          <img src="/logobeyaz.png" alt="Leziz Diyet" />
          <h1>Yönetici girişi</h1>
          {configured ? (
            <>
              <label>
                E-posta
                <input type="email" name="email" autoComplete="username" required />
              </label>
              <label>
                Parola
                <input type="password" name="password" autoComplete="current-password" required />
              </label>
              <button className="green" disabled={busy}>
                <ShieldCheck />
                Giriş yap
              </button>
            </>
          ) : (
            <p>Yönetici erişimi henüz tanımlanmadı.</p>
          )}
          <p role="alert">{err}</p>
          <a href="/">Siteye dön</a>
        </form>
      </main>
    )
  const active = rows.filter((x) => x.status === 'active' && !x.is_archived)
  const soon = (x: Row) => x.estimated_end_date >= today() && x.estimated_end_date <= plus(today(), 3)
  const member = k === 'members'
  const tabs = orders
    ? member
      ? ['', 'future', 'frozen', 'special', 'debt']
      : ['', 'active', 'pending_payment', 'completed', 'cancelled', 'archive']
    : fields[k]?.is_active
      ? ['', 'yes', 'no']
      : ship
        ? ['', 'scheduled', 'delivered']
        : k === 'ld_contact_messages'
          ? ['', 'new', 'read', 'replied']
          : []
  const names: Row = {
    '': member ? 'Bitiş takibi' : 'Tümü',
    soon: 'Son 3 gün',
    special: 'Juice / Telafi / Özel',
    frozen: 'Donduranlar',
    future: 'Yeni başlayacak',
    debt: 'Bakiyesi olan',
    archive: 'Arşiv',
    yes: 'Aktif',
    no: 'Pasif',
  }
  const quicks: Row = {
    '': 'Tümü',
    soon: 'Son 3 gün',
    tomorrow: 'Yarın son',
    cal: 'Kalorisi eksik',
    sunday: 'Pazar hariç',
    week: 'Hafta sonu hariç',
    notes: 'Notu olanlar',
  }
  const calOf = (x: Row) =>
    String(x.dietitian_note || '').match(/\b(\d{3,4})\b/)?.[1] ||
    String(x.order_note || '').match(/(\d{3,4})\s*kcal/i)?.[1]
  function checkQuick(x: Row) {
    switch (quick) {
      case 'soon':
        return soon(x)
      case 'tomorrow':
        return x.estimated_end_date === plus(today(), 1)
      case 'cal':
        return !calOf(x) && !/juice|detoks|shot/i.test(x.package_title)
      case 'sunday':
        return x.delivery_schedule_type === 'except_sunday'
      case 'week':
        return x.delivery_schedule_type === 'weekdays_only'
      case 'notes':
        return !!(x.special_ops_note || x.courier_note || x.dietitian_note || x.order_note)
      default:
        return true
    }
  }
  const base = home
    ? rows.filter((x) => ['active', 'pending_payment'].includes(x.status))
    : member
      ? rows
          .filter((x) => !x.is_archived)
          .sort((a, b) =>
            filter === 'future'
              ? String(b.created_at).localeCompare(String(a.created_at))
              : String(a.estimated_end_date).localeCompare(String(b.estimated_end_date)),
          )
      : rows
  function matches(x: Row, f: string) {
    if (member) {
      if (f === 'debt') return x.balance_due > 0 && x.status !== 'cancelled'
      if (f === 'frozen') return x.status === 'frozen'
      if (x.status !== 'active') return false
      if (f === 'special')
        return /juice|telafi|özel/i.test(x.package_title + ' ' + (x.special_ops_note || ''))
      return f === 'future' ? x.start_date > today() : true
    }
    if (f === 'archive') return x.is_archived
    if (orders && x.is_archived) return false
    return (
      !f ||
      (f === 'soon'
        ? soon(x)
        : f === 'future'
          ? x.start_date > today()
          : f === 'debt'
            ? x.balance_due > 0
            : f === 'yes'
              ? x.is_active
              : f === 'no'
                ? !x.is_active
                : x.status === f)
    )
  }
  const filtered = base.filter(
    (x) =>
      matches(x, filter) &&
      checkQuick(x) &&
      (!query ||
        JSON.stringify([x, k === 'neighborhoods' ? more.find((z) => z.id === x.district_id)?.name : ''])
          .toLocaleLowerCase('tr')
          .includes(query.toLocaleLowerCase('tr'))),
  )
  if (k === 'orders' && sort !== 'new')
    filtered.sort((a, b) =>
      sort === 'old'
        ? String(a.created_at).localeCompare(String(b.created_at))
        : sort === 'price'
          ? b.grand_total - a.grand_total
          : String(a.start_date).localeCompare(String(b.start_date)),
    )
  const size = home ? 10 : k === 'packages' ? 12 : orders ? limit : 25
  const visible = filtered.slice(page * size, (page + 1) * size)
  const units = (xs: Row[]) => xs.reduce((v, x) => v + Number(x.package_quantity), 0)
  function edit(x: Row, manual = false) {
    run(async () => {
      const inK = orders ? 'orders' : k
      T(['coupons', 'addon_products'].includes(k) ? await list('packages') : more)
      if (manual) {
        A({ manual: true, catalog: await api({ action: 'catalog' }) })
        return
      }
      if (inK === 'orders') {
        A({ ...(await api({ action: 'detail', id: x.id })), first: earliest() })
        return
      }
      if (!fields[k]) {
        A(x)
        return
      }
      if (x.id) {
        A(x)
        return
      }
      const defaults: Row = {
        is_active: true,
        is_popular: false,
        sort_order: 0,
        discount_type: 'percent',
        block_type: 'holiday',
        side: 'Anadolu Yakası',
        date: today(),
        body: ['', ''],
        custom_duration_prices: [{ days: 5, total_price: 0 }],
        columns: ['Gün', 'Sabah', 'Öğle', 'Akşam'],
        rows: [],
        period_fees: {},
        sample_menu_table: [],
        categories: [],
        calories: [1200, 1500, 1800],
      }
      A(defaults)
    })
  }
  function operate(action: string, r: Row) {
    const ask: Row = {
      freeze:
        date(r.delivery_date) +
        ' tarihindeki ' +
        r.package_quantity +
        ' paketi dondurup sona eklemek istiyor musun?',
      eft: tl(r.grand_total) + ' tutarındaki tek siparişin hesaba geçtiğini doğruluyor musun?',
      open: 'Teslimat günü yeniden açılsın mı?',
      delivered: 'Bu sevkiyat teslim edildi mi?',
      manual:
        'Sipariş oluşturulsun mu? Toplam ' +
        tl(r.total / 100) +
        ' · Tahsil edilen ' +
        tl(r.paid) +
        ' · Kalan ' +
        tl(r.total / 100 - Number(r.paid || 0)),
      collect: tl(r.amount) + ' tutarındaki havale hesaba geçti mi?',
      customer: 'Mesaj üyenin Hesabım sayfasında görünsün mü?',
      cancel: 'Bu ödenmemiş sipariş ve bekleyen teslimatları iptal edilsin mi?',
      reprice: 'Sipariş toplamı ' + tl(r.amount) + ' olarak güncellensin mi?',
      note: 'İç not geçmişe eklensin mi?',
      save: 'Bu değişiklikler kaydedilsin mi?',
    }
    if (!confirm(ask[action])) return
    run(async () => {
      const a = await api({
        action,
        k: orders ? 'orders' : k,
        id: r.id,
        day: r.blocked_date,
        r:
          action === 'eft'
            ? { amount: r.grand_total }
            : ['save', 'manual', 'collect', 'customer', 'reprice', 'cancel', 'note'].includes(action)
              ? r
              : undefined,
      })
      A(null)
      N(a.warning || 'İşlem tamamlandı.')
      U((x) => x + 1)
    })
  }
  const editable = fields[k] && !['orders', 'ld_contact_messages', 'contact_messages'].includes(k)
  const metrics = [
    [
      Wallet,
      'Tahsil edilen',
      tl(
        rows.reduce(
          (s, x) =>
            s +
            (x.status === 'cancelled'
              ? 0
              : x.payment_status === 'paid'
                ? Number(x.grand_total)
                : x.payment_method === 'eft' && x.balance_due > 0
                  ? Math.max(0, x.grand_total - x.balance_due)
                  : 0),
          0,
        ),
      ),
      rows.length + ' sipariş',
      'orders',
      '',
    ],
    [Truck, 'Bugünkü sevkiyat', units(more) + ' paket', more.length + ' sevkiyat kaydı', 'dispatch', ''],
    [UsersRound, 'Müşteriler', count + ' kişi', active.length + ' aktif paket', 'profiles', ''],
    [
      Clock,
      'Paketi bitecekler',
      active.filter(soon).length + ' paket',
      'Bugün ve sonraki 3 gün',
      'members',
      'soon',
    ],
  ] as const
  return (
    <div className="ld-admin ad-shell">
      {open && <button className="ad-dim" aria-label="Menüyü kapat" onClick={() => O(false)} />}
      <aside className={open ? 'shown' : ''}>
        <div className="ad-brand">
          <img src="/logobeyaz.png" alt="Leziz Diyet" />
          <strong>Ela Teknoloji & Tasarım</strong>
          <small>YÖNETİM PANELİ</small>
        </div>
        <nav>
          {Object.entries(sections).map(([key, title], i) => {
            const Icon = icons[i]
            return (
              <div key={key}>
                {groups[i] && <small>{groups[i]}</small>}
                <button className={key === k ? 'chosen' : ''} onClick={() => go(key)}>
                  <Icon />
                  {title}
                </button>
              </div>
            )
          })}
        </nav>
        <div className="ad-bottom">
          <a href="/" target="_blank">
            Siteyi gör <ArrowUpRight />
          </a>
          <button onClick={logout}>
            <LogOut />
            Çıkış
          </button>
        </div>
      </aside>
      <div className="ad-main">
        <header>
          <button className="ad-mobile" onClick={() => O(true)}>
            <Menu />
          </button>
          <h1>{sections[k]}</h1>
          <span>{email}</span>
          <button aria-label="Yenile" onClick={() => U((x) => x + 1)}>
            <RefreshCw />
          </button>
        </header>
        <main>
          {message && <p className="ad-good">{message}</p>}
          {err && !modal && <p role="alert">{err}</p>}
          {loading ? (
            <p>Yükleniyor…</p>
          ) : !err || rows.length ? (
            <>
              {home && (
                <div className="ad-stats">
                  {metrics.map(([Icon, a, b, c, key, f]) => (
                    <button
                      key={a}
                      onClick={() => {
                        if (key === 'dispatch') D(today())
                        go(key, f)
                      }}
                    >
                      <span>
                        <Icon />
                        {a}
                      </span>
                      <strong>{b}</strong>
                      <small>{c}</small>
                    </button>
                  ))}
                </div>
              )}
              <div className="ad-panel">
                <div className="ad-top">
                  <div>
                    <h2>
                      {home ? 'Güncel siparişler' : sections[k]} <small>({filtered.length})</small>
                    </h2>
                    {ship && (
                      <p>
                        {units(filtered)} paket · {filtered.length} sevkiyat
                      </p>
                    )}
                    {k === 'calendar_blocks' && (
                      <p>Yeni siparişleri etkiler. Mevcut teslimatlar otomatik taşınmaz.</p>
                    )}
                  </div>
                  {home ? (
                    <button className="green" onClick={() => go('orders')}>
                      Tüm siparişler <ChevronRight />
                    </button>
                  ) : (
                    <>
                      {k === 'orders' && (
                        <select
                          aria-label="Sırala"
                          value={sort}
                          onChange={(e) => {
                            S(e.target.value)
                            P(0)
                          }}
                        >
                          <option value="new">En yeni</option>
                          <option value="old">En eski</option>
                          <option value="price">En yüksek tutar</option>
                          <option value="start">Başlangıç tarihi</option>
                        </select>
                      )}
                      {orders && (
                        <select
                          aria-label="Sayfa boyutu"
                          value={limit}
                          onChange={(e) => {
                            Y(Number(e.target.value))
                            P(0)
                          }}
                        >
                          {[10, 25, 50, 100].map((n) => (
                            <option key={n} value={n}>
                              {n} / sayfa
                            </option>
                          ))}
                        </select>
                      )}
                      <label className="ad-search">
                        <Search />
                        <input
                          placeholder="Kayıtlarda ara…"
                          value={query}
                          onChange={(e) => {
                            Q(e.target.value)
                            P(0)
                          }}
                        />
                      </label>
                      {editable && (
                        <button className="green" disabled={busy} onClick={() => edit({})}>
                          <Plus />
                          Yeni ekle
                        </button>
                      )}
                      {orders && (
                        <button className="green" disabled={busy} onClick={() => edit({}, true)}>
                          <Plus />
                          Manuel sipariş
                        </button>
                      )}
                      {k === 'newsletter_subscribers' && (
                        <button
                          disabled={!filtered.length || busy}
                          className="green"
                          onClick={() =>
                            run(() =>
                              excel(
                                'Leziz-Aboneler',
                                [
                                  ['E-posta', 'Kayıt tarihi'],
                                  ...filtered.map((x) => [x.email, date(x.created_at)]),
                                ],
                                [42, 22],
                              ),
                            )
                          }
                        >
                          <Download /> Excel
                        </button>
                      )}
                      {ship && (
                        <>
                          <input
                            aria-label="Sevkiyat günü"
                            type="date"
                            value={day}
                            onChange={(e) => {
                              if (e.target.value) D(e.target.value)
                            }}
                          />
                          <button onClick={() => D(plus(today(), 1))}>Yarın</button>
                          <button
                            disabled={!filtered.length}
                            className="green"
                            onClick={() => run(() => download(filtered, day))}
                          >
                            <Download />
                            Excel
                          </button>
                          <button disabled={!filtered.length} onClick={() => window.print()}>
                            <Printer />
                            80 × 80
                          </button>
                        </>
                      )}
                    </>
                  )}
                </div>
                {!home && tabs.length > 0 && (
                  <div className={member ? 'ad-tabs ld12-tabs' : 'ad-tabs'}>
                    {tabs.map((f) => (
                      <button
                        key={f}
                        className={filter === f ? 'green' : ''}
                        onClick={() => {
                          F(f)
                          Z('')
                          P(0)
                        }}
                      >
                        {member ? (
                          <>
                            <strong>{base.filter((x) => matches(x, f)).length}</strong>
                            {names[f]}
                            {f === 'debt' && (
                              <small>
                                {tl(
                                  base
                                    .filter((x) => matches(x, f))
                                    .reduce((a, x) => a + Number(x.balance_due), 0),
                                )}
                              </small>
                            )}
                          </>
                        ) : (
                          <>
                            {names[f] || labels[f]} · {base.filter((x) => matches(x, f)).length}
                          </>
                        )}
                      </button>
                    ))}
                  </div>
                )}
                {member && (
                  <div className="ad-tabs">
                    {Object.entries(quicks).map(([key, v]) => (
                      <button
                        key={key}
                        className={quick === key ? 'green' : ''}
                        onClick={() => {
                          Z(key)
                          P(0)
                        }}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                )}
                {!visible.length && <p className="ad-empty">Bu seçimde kayıt bulunamadı.</p>}
                <div className={k === 'packages' ? 'ad-products' : ''}>
                  {visible.map((x) => {
                    if (member)
                      return (
                        <article className="ld12-member" key={x.id}>
                          <div>
                            <strong>{x.customer_name}</strong>
                            <p>
                              {x.customer_phone} · {x.district_name}
                            </p>
                            <code>{x.order_number}</code>
                          </div>
                          <div>
                            {date(x.start_date)} → <b>{date(x.estimated_end_date)}</b>
                            <p>
                              {x.duration_days} gün · {x.left} paket kaldı · {x.held} dondurma
                            </p>
                          </div>
                          <div>
                            <strong>{x.package_title}</strong>
                            <p>
                              {calOf(x) ? calOf(x) + ' kcal · ' : ''}
                              {x.delivery_schedule_type === 'weekdays_only'
                                ? 'Hafta içi'
                                : x.delivery_schedule_type === 'except_sunday'
                                  ? 'Pazar hariç'
                                  : 'Her gün'}
                            </p>
                            {x.courier_note && <p className="courier">Kurye · {x.courier_note}</p>}
                            {x.dietitian_note && <p>{x.dietitian_note}</p>}
                            {x.order_note && <p>{x.order_note}</p>}
                            {x.special_ops_note && <p className="ops">{x.special_ops_note}</p>}
                          </div>
                          <div>
                            {x.balance_due > 0 && <p className="ops">{tl(x.balance_due)} bakiye</p>}
                            <button disabled={busy} onClick={() => edit(x)}>
                              Düzenle <ChevronRight />
                            </button>
                          </div>
                        </article>
                      )
                    const y = x.orders || x
                    const sub = orders
                      ? x.package_title +
                        ' · ' +
                        x.duration_days +
                        ' gün · ' +
                        x.district_name +
                        ' / ' +
                        x.neighborhood_name
                      : ship
                        ? dispatch(x).slice(0, 6).join(' · ')
                        : k === 'neighborhoods'
                          ? more.find((z) => z.id === x.district_id)?.name +
                            ' · ' +
                            (x.delivery_time_note || '') +
                            ' · ' +
                            (x.custom_daily_fee == null ? 'İlçe tarifesi' : tl(x.custom_daily_fee))
                          : k === 'profiles'
                            ? [x.phone, x.email, x.district, x.neighborhood].filter(Boolean).join(' · ')
                            : [
                                x.category,
                                x.message,
                                x.answer,
                                x.description,
                                x.reason ? date(x.blocked_date) : '',
                                x.week_start_date ? date(x.week_start_date) : '',
                                x.action_type,
                                x.subject,
                                x.created_at ? date(x.created_at) : '',
                                x.discount_type
                                  ? x.discount_value +
                                    ' ' +
                                    labels[x.discount_type] +
                                    ' · ' +
                                    x.used_count +
                                    ' kullanım'
                                  : '',
                                x.price != null ? tl(x.price) : '',
                                x.sort_order != null ? 'Sıra ' + x.sort_order : '',
                                x.side,
                                x.default_daily_fee != null ? tl(x.default_daily_fee) : '',
                              ]
                                .filter(Boolean)
                                .join(' · ')
                    const image = x.cover_image || x.logo || x.media_url || x.image || x.image_url
                    return (
                      <article key={x.id} className={'ad-row ' + (x.is_popular ? 'ad-pop' : '')}>
                        {image && <img src={image} alt="" />}
                        <div className="ad-data">
                          <div className="ad-title">
                            {y.order_number && <code>{y.order_number}</code>}
                            <strong>{y.customer_name || name(x)}</strong>
                            {x.is_popular && (
                              <mark>
                                <Star />
                                Popüler
                              </mark>
                            )}
                            {(x.status || x.is_active != null || x.is_read != null) && (
                              <small
                                className={
                                  x.status === 'pending_payment' || x.is_active === false ? 'off' : ''
                                }
                              >
                                {labels[x.status] ||
                                  x.status ||
                                  (x.is_read != null
                                    ? x.is_read
                                      ? 'Okundu'
                                      : 'Yeni'
                                    : x.is_active
                                      ? 'Aktif'
                                      : 'Pasif')}
                              </small>
                            )}
                          </div>
                          <p>{sub}</p>
                          {orders && (
                            <p>
                              {x.customer_phone}　·　{date(x.start_date)} – {date(x.estimated_end_date)}　·　
                              {labels[x.payment_status] || x.payment_status}{' '}
                              {x.balance_due > 0 ? ' · Bakiye ' + tl(x.balance_due) : ''}
                            </p>
                          )}
                          {ship && (
                            <p>
                              {y.package_title} · {x.package_quantity} paket · {dispatch(x)[7]}
                            </p>
                          )}
                          {k === 'packages' && (
                            <div className="ad-tiers">
                              {(x.leziz_options?.office_variants?.length
                                ? x.leziz_options.office_variants[0].tiers
                                : x.custom_duration_prices
                              )?.map((t: Row) => (
                                <span key={t.days}>
                                  {t.days} gün · {tl(t.total_price)}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        {orders && <strong className="ad-sum">{tl(x.grand_total)}</strong>}
                        {ship && x.status === 'scheduled' && day <= today() && (
                          <button disabled={busy} onClick={() => operate('delivered', x)}>
                            Teslim edildi
                          </button>
                        )}
                        {(orders || fields[k] || k === 'profiles') && (
                          <button disabled={busy} onClick={() => edit(x)}>
                            {orders ? 'Detay / Takvim' : k === 'profiles' ? 'İncele' : 'Düzenle'}
                            <ChevronRight />
                          </button>
                        )}
                      </article>
                    )
                  })}
                </div>
                {!home && filtered.length > size && (
                  <div className="ad-pages">
                    <button disabled={!page} onClick={() => P(page - 1)}>
                      Önceki
                    </button>
                    {page + 1} / {Math.ceil(filtered.length / size)}
                    <button disabled={(page + 1) * size >= filtered.length} onClick={() => P(page + 1)}>
                      Sonraki
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : null}
        </main>
      </div>
      {ship && (
        <div className="ad-print">
          {filtered.flatMap((x) =>
            Array.from({ length: x.package_quantity }, (_, i) => (
              <section key={x.id + i}>
                <b>Leziz Diyet · {date(day)}</b>
                <h2>{x.orders.customer_name}</h2>
                {dispatch(x).slice(0, 2).join(' / ')}
                <p>{dispatch(x)[4]}</p>
                <p>{x.orders.customer_phone}</p>
                <p>{x.orders.package_title}</p>
                {x.orders.order_number} · {i + 1}/{x.package_quantity}
                <p>{dispatch(x)[7]}</p>
              </section>
            )),
          )}
        </div>
      )}
      {modal && (
        <dialog
          ref={box}
          onCancel={(e) => {
            e.preventDefault()
            if (!busy) {
              A(null)
              E('')
            }
          }}
        >
          <div className="ad-top">
            <h2>{modal.manual ? 'Manuel sipariş' : modal.order_number || sections[k]}</h2>
            <button
              disabled={busy}
              aria-label="Kapat"
              onClick={() => {
                A(null)
                E('')
              }}
            >
              <X />
            </button>
          </div>
          {err && <p role="alert">{err}</p>}
          {modal.manual ? (
            <Manual data={modal.catalog} busy={busy} save={(r) => operate('manual', r)} />
          ) : k === 'profiles' ? (
            <div className="ad-summary">
              <h3>{modal.full_name}</h3>
              {modal.phone} · {modal.email}
              <p>
                {modal.district} / {modal.neighborhood}
              </p>
              <button
                onClick={() => {
                  go('orders')
                  Q(modal.email || modal.phone || modal.full_name)
                }}
              >
                Siparişlerini ara
              </button>
            </div>
          ) : (
            <Editor
              k={orders ? 'orders' : k}
              initial={modal}
              options={options}
              save={(r) => operate('save', r)}
              act={operate}
              busy={busy}
            />
          )}
        </dialog>
      )}
    </div>
  )
}
