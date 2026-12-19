import 'server-only'
import { stories } from './editorial'
import { createClient } from '@supabase/supabase-js'
import { createServerSupabase } from '@/lib/supabase/server'
import { available, matchRegion, type Product, type Catalog, type Region, type Addon } from './engine'

export function catalogDb() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || process.env.SUPABASE_SECRET_KEY?.trim()
  if (!url || !key) throw new Error('LD_ENV')
  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  })
}
const fields =
  'id,woo_id,slug,title,category,short_description,cover_image,meal_count_text,is_popular,custom_duration_prices,leziz_options'
export async function products(slugs?: string[]) {
  const db = catalogDb()
  let q = db.from('packages').select(fields).eq('is_active', true).order('sort_order')
  if (slugs) q = q.in('slug', slugs)
  const { data, error, status } = await q
  if (error) {
    const code = error.code?.match(/^[A-Za-z0-9_]+$/)?.[0] || 'HTTP_' + status
    console.error('[LD-KATALOG]', code, status)
    throw new Error('LD_' + code)
  }
  const list = (data as Product[]).filter(available).map((p) => ({
    ...p,
    is_popular: p.leziz_options.panel_popular ?? (Number(p.woo_id) === 2136 || p.is_popular),
    cover_image:
      p.leziz_options.panel_cover || (stories[p.woo_id] ? '/ld5/' + p.woo_id + '.webp' : p.cover_image),
  }))
  if (data.length && !list.length) throw new Error('LD_FIYAT_FORMATI')
  if (!data.length && !slugs)
    console.warn('[LD-KATALOG] Aktif kayıt bulunamadı. Proje bağlantısını ve veri erişimini kontrol edin.')
  if (slugs?.length === 1 && list.length === 1) {
    const menu = await db
      .from('packages')
      .select('sample_menu_table')
      .eq('id', list[0].id)
      .eq('is_active', true)
      .maybeSingle()
    if (menu.error) console.warn('[LD-MENU] Örnek menü okunamadı', menu.error.code)
    else if (Array.isArray(menu.data?.sample_menu_table))
      list[0].sample_menu_table = menu.data.sample_menu_table
  }
  return list
}
export async function getList() {
  try {
    return { list: await products(), issue: '' }
  } catch (e) {
    const code = e instanceof Error && /^LD_[A-Za-z0-9_]+$/.test(e.message) ? e.message : 'LD_BAGLANTI'
    console.error('[LD-KATALOG]', code)
    return {
      list: [] as Product[],
      issue:
        'Paketler şu anda yüklenemiyor.' + (process.env.NODE_ENV === 'development' ? ' (' + code + ')' : ''),
    }
  }
}
export async function loadCatalog(
  slugs: string[],
  regionIds?: number[],
): Promise<Catalog & { city: number }> {
  const db = catalogDb()
  const { data: city } = await db
    .from('cities')
    .select('id')
    .eq('is_active', true)
    .in('name', ['İstanbul', 'Istanbul', 'İSTANBUL', 'ISTANBUL'])
    .single()
  if (!city) throw new Error('İstanbul teslimat kaydı bulunamadı.')
  let aq = db
    .from('neighborhoods')
    .select('id,district_id,name,delivery_time_note,custom_daily_fee,period_fees', { count: 'exact' })
    .eq('is_active', true)
    .order('id')
  if (regionIds) aq = aq.in('id', regionIds)
  const [ps, ds, ns, ads] = await Promise.all([
    slugs.length ? products(slugs) : Promise.resolve([] as Product[]),
    db
      .from('districts')
      .select('id,side,name,default_daily_fee')
      .eq('city_id', city.id)
      .eq('is_active', true),
    aq.range(0, 1999),
    db.from('addon_products').select('*').eq('is_active', true).order('title'),
  ])
  if (!ds.data || !ns.data || ns.data.length !== ns.count) throw new Error('Teslimat bölgeleri eksik.')
  const districts = new Map(ds.data.map((d) => [d.id, d] as const))
  const regions: Region[] = ns.data
    .flatMap((n) => {
      const d = districts.get(n.district_id)
      return d
        ? [
            {
              ...n,
              side: d.side,
              district: d.name,
              default_daily_fee: d.default_daily_fee,
            },
          ]
        : []
    })
    .sort((a, b) => a.district.localeCompare(b.district, 'tr') || a.name.localeCompare(b.name, 'tr'))
  if (ads.error) console.warn('Ek ürünler okunamadı', ads.error.code)
  const addons: Addon[] = (ads.data ?? []).map((a) => ({
    id: String(a.id),
    title: a.title,
    description: a.description,
    price: a.price,
    target_package_ids: a.target_package_ids,
  }))
  return { city: city.id, products: ps, regions, addons }
}
export async function profileRegion(c: Catalog & { city: number }) {
  const auth = await createServerSupabase()
  const {
    data: { user },
  } = await auth.auth.getUser()
  if (!user) return { userId: null, initial: 0 }
  const { data } = await catalogDb()
    .from('profiles')
    .select('city_id,city,district_id,district,neighborhood_id,neighborhood')
    .eq('id', user.id)
    .maybeSingle()
  return {
    userId: user.id,
    initial: matchRegion(c.regions, data, c.city)?.id ?? 0,
  }
}
