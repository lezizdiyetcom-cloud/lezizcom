import { manager } from '@/lib/ld/access'
import { catalogDb, loadCatalog, products } from '@/lib/ld/catalog'
import { stories } from '@/lib/ld/editorial'
import { content } from '@/lib/ld/content'
import { fields, cms, today, type Row } from '../../admin/model'
import { createHash, randomUUID } from 'node:crypto'
import { quote, validInput } from '@/lib/ld/engine'
import { starts, plans, schedule, type Plan } from '@/lib/ld/calendar'
import { dates } from '@/lib/ld/payment'
const reply = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } })
class Problem extends Error {}
function check(x: unknown, msg = 'Alanları kontrol et.') {
  if (!x) throw new Problem(msg)
}
function result(r: any) {
  if (r.error)
    throw new Problem(
      r.error.code === '23505'
        ? 'Bu kayıt zaten var.'
        : 'İşlem uygulanamadı (' +
            String(r.error.code || 'DB') +
            '). Yetkileri, kayıt durumunu ve 11-panel.sql dosyasını kontrol et.',
    )
  return r.data
}
const columns: Record<string, string> = {
  orders:
    'id,order_number,customer_name,customer_phone,customer_email,package_title,district_name,neighborhood_name,grand_total,balance_due,start_date,estimated_end_date,duration_days,status,payment_status,payment_method,is_archived,created_at',
  packages:
    'id,woo_id,title,slug,category,short_description,meal_count_text,cover_image,sort_order,is_popular,is_active,leziz_options,custom_duration_prices,sample_menu_table',
  profiles: 'id,full_name,email,phone,district,neighborhood,created_at',
  activity_logs: 'id,created_at,action_type,page_title,path',
  newsletter_subscribers: 'id,email,created_at',
  ld11_events: 'id,created_at,actor,action,subject',
  ld_contact_messages: 'id,created_at,full_name,email,phone,message,status',
  contact_messages: 'id,created_at,full_name,email,phone,message,is_read',
  districts: 'id,name,side,city_id,default_daily_fee,is_active',
  neighborhoods:
    'id,name,district_id,custom_daily_fee,delivery_time_note,delivery_order,period_fees,is_active',
  calendar_blocks: 'id,blocked_date,reason,block_type',
  weekly_menus: 'id,week_start_date,program_key,program_label,columns,rows,sent_count',
  coupons: 'id,used_count,' + Object.keys(fields.coupons).join(','),
  addon_products: 'id,' + Object.keys(fields.addon_products).join(','),
}
const detail =
  columns.orders +
  ',full_address,courier_note,order_note,dietitian_note,special_ops_note,delivery_schedule_type,invoice_type,height_cm,age,weight_kg,coupon_code,discount_total,logistics_fee_total,package_subtotal,addons_total'
const stamp = (r: any) => createHash('sha256').update(JSON.stringify(r)).digest('hex')
const isDate = (v: string) =>
  /^\d{4}-\d\d-\d\d$/.test(v) &&
  Number.isFinite(Date.parse(v)) &&
  new Date(v).toISOString().slice(0, 10) === v
function normalize(k: string, r: Row) {
  const o = r.leziz_options || {}
  return {
    ...r,
    _rev: stamp(r),
    ...(k === 'packages'
      ? {
          categories: o.categories || [],
          calories: o.calories || [],
          story_title: o.story_title ?? stories[r.woo_id]?.[0],
          story_text: o.story_text ?? stories[r.woo_id]?.[1],
          cover_image: o.panel_cover || (stories[r.woo_id] ? '/ld5/' + r.woo_id + '.webp' : r.cover_image),
          is_popular: o.panel_popular ?? (r.woo_id == 2136 || r.is_popular),
        }
      : {}),
  }
}
async function all(make: () => any) {
  const rows: Row[] = []
  for (let i = 0; i < 50000; i += 500) {
    const r = await make().range(i, i + 499)
    const page = result(r)
    rows.push(...page)
    if (page.length < 500) return rows
  }
  throw new Problem('Kayıt sayısı sınırı aşıldı. Tarih aralığını daralt.')
}
function tiers(arr: any) {
  check(
    Array.isArray(arr) &&
      arr.length &&
      arr.length <= 100 &&
      new Set(arr.map((t: Row) => t.days)).size === arr.length,
    'En az bir benzersiz gün ve fiyat gir.',
  )
  return arr.map((t: Row) => {
    check(
      Number.isInteger(t.days) &&
        t.days > 0 &&
        t.days <= 365 &&
        Number(t.total_price) > 0 &&
        Number(t.total_price) < 10000000,
      'Gün veya fiyat geçersiz.',
    )
    return {
      ...t,
      days: t.days,
      total_price: +t.total_price,
      daily_price: Math.round((t.total_price * 100) / t.days) / 100,
      label: t.days + ' Günlük',
    }
  })
}
function validate(k: string, r: Row) {
  const out: Row = {}
  for (const [f, spec] of Object.entries(fields[k])) {
    let val = r[f]
    const type = (spec.split('|')[1] || 'text').replace('!', '')
    if (typeof val === 'string') val = val.trim()
    if (val == null || val === '') {
      check(!spec.endsWith('!'), spec.split('|')[0] + ' zorunlu.')
      if (val !== undefined) out[f] = val === '' && ['num', 'int', 'date', 'time'].includes(type) ? null : val
      continue
    }
    if (type === 'bool') check(typeof val === 'boolean')
    else if (type === 'int' || type === 'num' || type === 'district') {
      val = Number(val)
      check(Number.isFinite(val) && val >= 0 && val < 1e8 && (type === 'num' || Number.isSafeInteger(val)))
    } else if (type === 'tiers') val = val?.length ? tiers(val) : []
    else if (type === 'fees')
      check(
        typeof val === 'object' &&
          !Array.isArray(val) &&
          Object.entries(val).every(
            ([a, b]) => /^[1-9]\d*$/.test(a) && Number.isFinite(Number(b)) && Number(b) >= 0,
          ),
      )
    else if (['tags', 'nums', 'ids', 'body', 'menu', 'grid'].includes(type)) {
      check(Array.isArray(val) && val.length < 500)
      if (type === 'nums') check(val.every((v: any) => Number.isInteger(v) && v >= 0 && v < 20000))
      if (['tags', 'ids', 'body'].includes(type)) check(val.every((v: any) => typeof v === 'string'))
      if (type === 'body')
        check(
          val.length > 0 && val.length % 2 === 0 && val.every((x: string) => x.trim()),
          'Her bölümün başlığını ve metnini doldur.',
        )
      if (type === 'menu')
        check(
          val.every(
            (d: any) =>
              typeof d.day === 'string' &&
              Array.isArray(d.meals) &&
              d.meals.every(
                (m: any) =>
                  typeof m.title === 'string' &&
                  (!m.desc || typeof m.desc === 'string') &&
                  (!m.kcal || ['string', 'number'].includes(typeof m.kcal)),
              ),
          ),
        )
      if (type === 'grid')
        check(
          val.length > 0 &&
            val.every((a: any) => Array.isArray(a) && a.every((v: any) => typeof v === 'string')),
        )
    } else {
      check(typeof val === 'string' && val.length <= 15000)
      if (type === 'url')
        check(
          /^(https:\/\/[^/]|\/(?!\/))/.test(val) && !/[\s\\\x00-\x1f]/.test(val),
          'Adres / veya https:// ile başlamalı.',
        )
      if (type === 'slug')
        check(
          /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(val),
          'Adres için küçük İngilizce harf, rakam ve tire kullan.',
        )
      if (type === 'date') check(isDate(val))
      if (type === 'time') check(Number.isFinite(Date.parse(val)))
      if (type.includes(',')) check(type.split(',').includes(val))
    }
    out[f] = val
  }
  if (k === 'coupons') {
    out.code = out.code.toLocaleUpperCase('tr')
    check(
      /^[\p{L}\d_-]{1,48}$/u.test(out.code) &&
        out.discount_value > 0 &&
        (out.discount_type !== 'percent' || out.discount_value <= 100) &&
        (!out.starts_at || !out.expires_at || Date.parse(out.starts_at) < Date.parse(out.expires_at)),
      'Kupon kodunu, indirimi ve tarihleri kontrol et.',
    )
  }
  if (k === 'blog') out.minutes = Math.max(1, Math.ceil(out.body.join(' ').split(/\s+/).length / 180))
  if (k === 'weekly_menus')
    check(
      new Date(out.week_start_date).getUTCDay() === 1 &&
        out.columns.length &&
        out.rows.every((a: string[]) => a.length === out.columns.length),
      'Pazartesi seç ve menü sütunlarını kontrol et.',
    )
  return out
}
export async function POST(req: Request) {
  try {
    if (
      req.headers.get('x-ld-admin') !== '1' ||
      !req.headers.get('content-type')?.startsWith('application/json') ||
      req.headers.get('sec-fetch-site') === 'cross-site'
    )
      return reply({}, 403)
    const user = await manager()
    if (!user) return reply({ error: 'Yönetici oturumu gerekli.' }, 403)
    const raw = await req.text()
    check(raw.length < 500000)
    const { action, k, id, r, day } = JSON.parse(raw)
    const db = catalogDb()
    if (action === 'who') return reply({ ok: true })
    if (action === 'count') {
      const res = await db.from('profiles').select('id', { head: true, count: 'exact' })
      result(res)
      return reply(res.count)
    }
    const log = async (a: string, s: string) => {
      const e = await db.from('ld11_events').insert({ actor: user.id, action: a, subject: s })
      return reply({ ok: true, warning: e.error ? 'Kaydedildi ancak işlem geçmişine yazılamadı.' : '' })
    }
    if (action === 'list') {
      if (cms.includes(k)) return reply((await content(k, true)).map((x) => normalize(k, x)))
      if (k === 'dispatch') {
        check(isDate(day))
        return reply(
          await all(() =>
            db
              .from('order_deliveries')
              .select(
                'id,delivery_date,status,package_quantity,courier_note,orders!inner(order_number,customer_name,customer_phone,district_name,neighborhood_name,full_address,courier_note,package_title,status,temp_address_changes,temp_address_notes)',
              )
              .eq('delivery_date', day)
              .in('status', ['scheduled', 'preparing', 'delivered'])
              .in('orders.status', ['active', 'completed'])
              .order('id'),
          ),
        )
      }
      check(Object.hasOwn(columns, k))
      const sort =
        (
          {
            orders: 'created_at',
            profiles: 'created_at',
            packages: 'sort_order',
            calendar_blocks: 'blocked_date',
            weekly_menus: 'week_start_date',
            neighborhoods: 'name',
            districts: 'name',
          } as Row
        )[k] || (columns[k].includes('created_at') ? 'created_at' : 'id')
      const rows = await all(() => {
        const query = db
          .from(k)
          .select(columns[k])
          .order(sort, { ascending: !['created_at', 'week_start_date'].includes(sort) })
        return sort === 'id' ? query : query.order('id')
      })
      return reply(rows.map((x) => normalize(k, x)))
    }
    if (action === 'detail') {
      const o = result(await db.from('orders').select(detail).eq('id', id).single())
      return reply({
        ...normalize('orders', o),
        deliveries: result(
          await db
            .from('order_deliveries')
            .select('id,delivery_date,status,package_quantity')
            .eq('order_id', id)
            .order('delivery_date'),
        ),
      })
    }
    if (['freeze', 'eft', 'delivered'].includes(action)) {
      result(
        await db.rpc('ld11_operation', {
          op: action,
          item: id,
          actor_id: user.id,
          expected: action === 'eft' ? Number(r.amount) : null,
        }),
      )
      return reply({ ok: true })
    }
    if (action === 'open') {
      result(
        await db.from('calendar_blocks').delete().eq('id', id).eq('blocked_date', day).select('id').single(),
      )
      return log(action, 'calendar_blocks/' + day)
    }
    if (action === 'catalog')
      return reply({ ...(await loadCatalog((await products()).map((p) => p.slug))), cal: await dates() })
    if (action === 'manual') {
      const s = r.selection
      check(validInput(s) && s.quantity === 1 && Object.hasOwn(plans, r.plan))
      const c = await loadCatalog([s.slug], [s.region]),
        p = c.products[0],
        zone = c.regions[0]
      const quoteInfo = quote(c, s),
        plan = r.plan as Plan,
        cal = await dates()
      check(
        quoteInfo.total === r.total &&
          starts(cal, plan, p.leziz_options.start_weekday_iso === 1).includes(r.start),
        'Fiyat veya tarih değişti. Formu yeniden aç.',
      )
      check(
        typeof r.name === 'string' &&
          r.name.trim().length >= 3 &&
          /^05\d{9}$/.test(r.phone) &&
          typeof r.address === 'string' &&
          r.address.trim().length > 7 &&
          (!r.email || /^\S+@\S+\.\S+$/.test(r.email)),
      )
      const { deliveries, end } = schedule(r.start, plan, s.days, 1, cal.closed),
        q = quoteInfo
      const order = {
        customer_name: r.name,
        customer_email: r.email || null,
        customer_phone: r.phone,
        district_name: zone.district,
        neighborhood_id: zone.id,
        neighborhood_name: zone.name,
        full_address: r.address,
        package_id: p.id,
        package_title: q.title,
        duration_days: s.days,
        delivery_schedule_type: plan,
        start_date: r.start,
        estimated_end_date: end,
        package_subtotal: (q.base + q.custom - q.discount) / 100,
        logistics_fee_total: q.delivery / 100,
        addons_total: q.extra / 100,
        grand_total: q.total / 100,
        payment_method: 'eft',
        order_note: [q.menu, ...q.labels, r.note].filter(Boolean).join(' · '),
        invoice_type: 'individual',
        invoice_details: { selection: s },
        discount_total: 0,
      }
      check(/^LD[0-9a-f]{32}$/.test(r.oid))
      const lines = [{ order, deliveries }],
        numbers = result(
          await db.rpc('ld05_create', {
            payload: {
              oid: r.oid,
              fp: stamp(lines),
              lines,
              amount: q.total,
              method: 'eft',
              sandbox: false,
              email: r.email,
            },
          }),
        )
      return log('create', 'orders/' + numbers.join(','))
    }
    check(action === 'save' && Object.hasOwn(fields, k) && r)
    const out = validate(k, r)
    if (cms.includes(k)) {
      const list = await content(k, true)
      const original = list.find((x) => x.id === id)
      check(!id || (original && stamp(original) === r._rev), 'İçerik güncellendi. Yeniden aç.')
      if (k === 'blog')
        check(!list.some((x) => x.id !== id && x.slug === out.slug), 'Bu yazı adresi kullanımda.')
      const key = k + ':' + (id || 'new-' + randomUUID()),
        version = original?.version || 0
      const row = {
        id: key,
        kind: k,
        patch:
          original && !id.startsWith('new-')
            ? {
                ...original._patch,
                ...Object.fromEntries(
                  Object.entries(out).filter(
                    ([key, value]) => JSON.stringify(value) !== JSON.stringify(original[key]),
                  ),
                ),
              }
            : out,
        editor: user.id,
        version: version + 1,
        updated_at: new Date().toISOString(),
      }
      result(
        await (
          version
            ? db.from('ld11_editor').update(row).eq('id', key).eq('version', version)
            : db.from('ld11_editor').insert(row)
        )
          .select('id')
          .single(),
      )
      return log(id ? 'update' : 'create', key)
    }
    check(id || !['orders', 'ld_contact_messages', 'contact_messages'].includes(k))
    const existing = id
      ? result(
          await db
            .from(k)
            .select(k === 'orders' ? detail : columns[k])
            .eq('id', id)
            .single(),
        )
      : null
    check(!id || stamp(existing) === r._rev, 'Kayıt değişti. Yeniden aç.')
    if (k === 'districts' && !id) out.city_id = (await loadCatalog([])).city
    if (k === 'packages') {
      const options = {
        ...existing?.leziz_options,
        panel_cover: out.cover_image,
        panel_popular: out.is_popular,
        story_title: out.story_title,
        story_text: out.story_text,
        calories: out.calories || [],
        categories: out.categories || [],
      }
      if (!id)
        Object.assign(options, { review_required: false, start_weekday_iso: null, office_variants: [] })
      if (existing?.leziz_options?.office_variants?.length) {
        options.office_variants = existing.leziz_options.office_variants.map((v: any, i: number) => ({
          ...v,
          tiers: tiers(r.leziz_options.office_variants[i].tiers),
        }))
      }
      if (!id) out.woo_id = null
      for (const f of ['categories', 'calories', 'story_title', 'story_text']) delete out[f]
      const prices = options.office_variants?.length
        ? options.office_variants.flatMap((v: Row) => v.tiers)
        : out.custom_duration_prices
      check(prices?.length > 0, 'En az bir süre ve fiyat ekle.')
      if (options.office_variants?.length) delete out.custom_duration_prices
      if (out.is_active) options.review_required = false
      out.leziz_options = options
      out.daily_base_price = Math.min(...prices.map((t: any) => t.total_price / t.days))
      if (id) {
        delete out.slug
        delete out.cover_image
      }
    }
    const saved = result(
      await (id ? db.from(k).update(out).eq('id', id) : db.from(k).insert(out)).select('id').single(),
    )
    return log(id ? 'update' : 'create', k + '/' + saved.id)
  } catch (e) {
    return reply(
      {
        error:
          e instanceof Problem
            ? e.message
            : 'İşlem tamamlanamadı. Supabase bağlantısını ve form alanlarını kontrol et.',
      },
      400,
    )
  }
}
