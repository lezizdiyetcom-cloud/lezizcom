export type Region = {
  id: number
  district_id: number
  district: string
  side: string
  name: string
  delivery_time_note: string | null
  period_fees: Record<string, number | string> | null
  custom_daily_fee: number | null
  default_daily_fee: number
}
type Profile = {
  city?: string | null
  city_id?: number | null
  district_id?: number | null
  neighborhood_id?: number | null
  district?: string | null
  neighborhood?: string | null
}
const norm = (v?: string | null) =>
  (v ?? '')
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .trim()
    .replace(/\s+(mahallesi|mah|mh)\.?$/u, '')
    .replace(/\s+/g, ' ')

export function matchRegion(rows: Region[], p: Profile | null, cityId: number) {
  if (!p || (p.city_id != null && Number(p.city_id) !== cityId) || (p.city && norm(p.city) !== 'istanbul'))
    return null
  if ((!p.district_id && !norm(p.district)) || (!p.neighborhood_id && !norm(p.neighborhood))) return null
  const matches = rows.filter(
    (r) =>
      (!p.district_id || r.district_id === Number(p.district_id)) &&
      (!p.neighborhood_id || r.id === Number(p.neighborhood_id)) &&
      (!p.district || norm(r.district) === norm(p.district)) &&
      (!p.neighborhood || norm(r.name) === norm(p.neighborhood)),
  )
  return matches.length === 1 ? matches[0] : null
}

export type Tier = { days: number; total_price: number }
type Variant = { code: string; name: string; tiers: Tier[] }
export type Product = {
  id: string
  woo_id: number
  slug: string
  title: string
  category: string | null
  short_description: string | null
  cover_image: string | null
  meal_count_text: string | null
  is_popular: boolean
  custom_duration_prices: Tier[]
  leziz_options: {
    panel_cover?: string
    panel_popular?: boolean
    story_text?: string
    story_title?: string
    calories: number[]
    office_variants: Variant[]
    categories: string[]
    review_required: boolean
    start_weekday_iso: number | null
  }
  sample_menu_table?: { day: string; meals: { title: string; desc?: string; kcal?: string }[] }[]
}
export type Addon = {
  id: string
  title: string
  price: number
  description: string | null
  target_package_ids?: string[] | null
}
export type Selection = {
  slug: string
  variant: string
  days: number
  region: number
  calorie: number
  diet: string
  remove: string[]
  extras: Record<string, number>
  quantity: number
}
export type Catalog = { products: Product[]; regions: Region[]; addons: Addon[] }
export const tl = (v: number) => v.toLocaleString('tr-TR', { maximumFractionDigits: 2 }) + ' TL'
function requireValue(condition: unknown, msg: string): asserts condition {
  if (!condition) throw new Error(msg)
}
function cents(n: unknown) {
  requireValue(
    ((typeof n === 'string' && n.trim() !== '') || typeof n === 'number') &&
      Number.isFinite(Number(n)) &&
      Number(n) >= 0,
    'Fiyat bilgisi eksik.',
  )
  return Math.round(Number(n) * 100)
}
export function variants(p: Product): Variant[] {
  const list = p.leziz_options.office_variants
  return list?.length ? list : [{ code: 'standard', name: 'Standart', tiers: p.custom_duration_prices }]
}
export function starting(p: Product) {
  return Math.min(
    ...variants(p).flatMap((v) => v.tiers.map((t) => Math.round(cents(t.total_price) / t.days) / 100)),
  )
}
export function available(p: Product) {
  return (
    !!p.leziz_options &&
    !p.leziz_options.review_required &&
    variants(p).every(
      (v) =>
        Array.isArray(v.tiers) &&
        v.tiers.length > 0 &&
        v.tiers.every(
          (t) =>
            Number.isInteger(t.days) &&
            t.days > 0 &&
            Number.isFinite(Number(t.total_price)) &&
            Number(t.total_price) > 0,
        ),
    )
  )
}
export function choices(p: Product) {
  const id = Number(p.woo_id)
  const diet = [{ key: 'standard', label: 'Standart', price: 0 }]
  if (![2230, 2232, 2233, 2247, 2518, 2536, 2236].includes(id)) {
    diet.push(
      { key: 'lactose_free', label: 'Laktozsuz', price: 100 },
      { key: 'dairy_free', label: 'Süt ürünsüz', price: 130 },
    )
    if ([1723, 2229].includes(id)) diet.push({ key: 'gluten_free', label: 'Glutensiz', price: 100 })
  }
  const meals = [1723, 2136, 2139, 2229, 2230, 2231, 2233, 2237, 2238, 2239, 2240, 2247].includes(id)
    ? [
        { key: 'breakfast', label: 'Kahvaltı', price: 80 },
        { key: 'lunch', label: 'Öğle', price: 100 },
        { key: 'dinner', label: 'Akşam', price: 100 },
      ]
    : []
  return { diet, meals }
}
export function offered(p: Product, a: Addon) {
  const ids = a.target_package_ids
  return ids == null || (Array.isArray(ids) && (!ids.length || ids.includes(p.id)))
}
export function transport(r: Region, days: number) {
  const special = r.period_fees?.[String(days)]
  return special != null && String(special).trim() !== ''
    ? cents(special)
    : cents(r.custom_daily_fee ?? r.default_daily_fee) * days
}
export function validInput(s: unknown): s is Selection {
  if (!s || typeof s !== 'object') return false
  const a = s as Selection
  return (
    typeof a.slug === 'string' &&
    a.slug.length <= 240 &&
    typeof a.variant === 'string' &&
    typeof a.diet === 'string' &&
    Number.isSafeInteger(a.days) &&
    Number.isSafeInteger(a.region) &&
    Number.isSafeInteger(a.calorie) &&
    Number.isSafeInteger(a.quantity) &&
    a.quantity > 0 &&
    a.quantity <= 99 &&
    Array.isArray(a.remove) &&
    a.remove.length <= 3 &&
    a.remove.every((m) => typeof m === 'string') &&
    new Set(a.remove).size === a.remove.length &&
    !!a.extras &&
    typeof a.extras === 'object' &&
    !Array.isArray(a.extras) &&
    Object.keys(a.extras).length <= 100 &&
    Object.values(a.extras).every((q) => Number.isSafeInteger(q) && q > 0 && q <= 99)
  )
}
export function quote(c: Catalog, s: Selection) {
  requireValue(validInput(s), 'Geçersiz paket seçimi.')
  const p = c.products.find((x) => x.slug === s.slug)
  requireValue(p && available(p), 'Bu paket artık satışta değil.')
  const variant = variants(p).find((v) => v.code === s.variant)
  const tier = variant?.tiers.find((t) => t.days === s.days)
  requireValue(variant && tier, 'Menü veya gün seçimini yenile.')
  const r = c.regions.find((x) => x.id === s.region)
  requireValue(r, 'Teslimata açık bir mahalle seç.')
  const calories = p.leziz_options.calories ?? []
  requireValue(
    calories.length ? calories.includes(s.calorie) : s.calorie === 0,
    'Kalori seçimini kontrol et.',
  )
  const { diet, meals } = choices(p)
  const pref = diet.find((x) => x.key === s.diet)
  requireValue(pref, 'Beslenme tercihini kontrol et.')
  const removed = s.remove.map((key) => {
    const m = meals.find((x) => x.key === key)
    requireValue(m, 'Bu öğün çıkarılamıyor.')
    return m
  })
  requireValue(removed.length < 3, 'En az bir ana öğün kalmalı.')
  const extras = Object.entries(s.extras).map(([id, qty]) => {
    const a = c.addons.find((x) => x.id === id && offered(p, x))
    requireValue(a, 'Ek ürün satışta değil. Seçimini yenile.')
    return { label: a.title, qty, amount: cents(a.price) * qty }
  })
  const base = cents(tier.total_price),
    custom = 100 * s.days * pref.price,
    discount = 100 * s.days * removed.reduce((a, b) => a + b.price, 0),
    extra = extras.reduce((a, b) => a + b.amount, 0),
    delivery = transport(r, s.days)
  const unit = base + custom - discount + extra + delivery
  const total = unit * s.quantity
  requireValue(Number.isSafeInteger(total) && base > discount, 'Tutar doğrulanamadı.')
  return {
    title: p.title,
    monday: p.leziz_options.start_weekday_iso === 1,
    photo: p.cover_image,
    slug: p.slug,
    menu: variant.name,
    area: r.district + ' / ' + r.name,
    time: r.delivery_time_note,
    labels: [
      ...(s.calorie ? [s.calorie + ' kcal'] : []),
      pref.label,
      ...removed.map((m) => m.label + ' hariç'),
    ],
    base,
    custom,
    discount,
    extra,
    extras,
    delivery,
    unit,
    total,
    days: s.days,
    quantity: s.quantity,
  }
}
export type Quote = ReturnType<typeof quote>
export const money = (amount: number) => tl(amount / 100)
