import { createHash, createHmac } from 'node:crypto'
import { isIP } from 'node:net'
import { current } from '@/lib/ld/session'
import { catalogDb, loadCatalog } from '@/lib/ld/catalog'
import { validInput, quote, type Selection } from '@/lib/ld/engine'
import { plans, schedule, starts, type Plan } from '@/lib/ld/calendar'
import { options, dates } from '@/lib/ld/payment'
import { measurements } from '@/lib/ld/person'
import { validateCouponForCart } from '@/lib/ld/coupon'
const bad = (error: string) => Response.json({ error }, { status: 400 })
export async function POST(req: Request) {
  if (req.headers.get('x-ld') !== '1' || Number(req.headers.get('content-length')) > 120000)
    return bad('Geçersiz istek.')
  try {
    const f = await req.formData(),
      v = (k: string) => String(f.get(k) || '').trim()
    const items: Selection[] = JSON.parse(v('items'))
    if (!Array.isArray(items) || !items.length || items.length > 50 || !items.every(validInput))
      return bad('Sepeti kontrol et.')
    const db = catalogDb()
    const [user, c, cal] = await Promise.all([
      current(),
      loadCatalog([...new Set(items.map((x) => x.slug))], [...new Set(items.map((x) => x.region))]),
      dates(),
    ])
    const email = (user?.email || v('email')).toLowerCase()
    const quotes = items.map((x) => quote(c, x)),
      ps = items.map((x) => c.products.find((p) => p.slug === x.slug)!)
    const code = v('coupon').toLocaleUpperCase('tr-TR')
    const discounts = items.map(() => 0)
    if (code) {
      if (!/^[\p{L}\d_-]{1,48}$/u.test(code)) return bad('Kupon kodunu kontrol et.')
      const check = await validateCouponForCart(db, {
        code,
        items: quotes.map((q, i) => ({
          packageId: ps[i].id,
          packageTitle: q.title,
          eligibleAmount: (q.total - q.quantity * q.delivery) / 100,
          cartItemId: String(i),
        })),
      })
      if (!check.valid) return bad(check.error || 'Bu kupon uygulanamadı.')
      for (let i = 0; i < items.length; i++)
        discounts[i] = Math.round((check.itemDiscounts[String(i)] || 0) * 100)
      if (discounts.reduce((a, b) => a + b, 0) !== Math.round(check.discountTotal * 100))
        return bad('Kupon tutarı doğrulanamadı.')
    }
    const sum = quotes.reduce((s, x) => s + x.total, 0),
      amount = sum - discounts.reduce((a, b) => a + b, 0)
    if (!Number.isSafeInteger(amount) || amount <= 0 || amount > 999999999)
      return bad('Tutarı kontrol et.')
    if (v('preview')) return Response.json({ amount, sum })
    const opt = options(),
      method = v('method'),
      name = v('full_name'),
      phone = v('phone').replace(/\D/g, '').slice(-10)
    if (
      !opt.terms ||
      !opt.privacy ||
      !v('accept') ||
      !(method === 'paytr' ? opt.paytr : method === 'eft' && opt.eft)
    )
      return bad('Ödeme ayarları veya sözleşme onayı eksik.')
    if (amount !== Number(v('amount')) || sum !== Number(v('sum')))
      return bad('Tutar değişti. Sepeti yenile.')
    if (
      !/^5\d{9}$/.test(phone) ||
      name.length < 3 ||
      name.length > 60 ||
      !/^\S+@\S+\.\S+$/.test(email) ||
      email.length > 100
    )
      return bad('İletişim bilgilerini kontrol et.')
    const invoice = v('invoice'),
      tax = v('tax')
    if (
      !['individual', 'corporate'].includes(invoice) ||
      (invoice === 'corporate'
        ? !/^\d{10}$/.test(tax) || !v('company') || !v('office')
        : !/^\d{11}$/.test(tax))
    )
      return bad('Fatura bilgilerini kontrol et.')
    const plan = v('plan') as Plan
    if (!Object.hasOwn(plans, plan)) return bad('Teslimat planını seç.')
    let measures
    try {
      measures = measurements(f)
    } catch {
      return bad('Boy, kilo ve yaş değerlerini kontrol et.')
    }
    const lines = items.map((x, i) => {
      const p = ps[i],
        q = quotes[i],
        r = c.regions.find((t) => t.id === x.region)!,
        start = v('start' + i),
        address = v('addr' + i)
      if (
        address.length < 8 ||
        address.length > 350 ||
        !starts(cal, plan, p.leziz_options.start_weekday_iso === 1).includes(start)
      )
        throw Error('date')
      const { deliveries, end } = schedule(start, plan, x.days, x.quantity, cal.closed)
      const summary = [
        q.menu,
        ...q.labels,
        ...q.extras.map((a) => a.label + ' × ' + a.qty * x.quantity),
        v('allergies').slice(0, 500),
        v('note').slice(0, 300),
      ]
        .filter(Boolean)
        .join(' · ')
      return {
        deliveries,
        order: {
          user_id: user?.id || null,
          customer_name: name,
          customer_email: email,
          customer_phone: '0' + phone,
          district_name: r.district,
          neighborhood_id: r.id,
          neighborhood_name: r.name,
          full_address: address,
          package_id: p.id,
          package_title: q.title,
          duration_days: x.days,
          delivery_schedule_type: plan,
          start_date: start,
          estimated_end_date: end,
          package_subtotal: ((q.base + q.custom - q.discount) * x.quantity) / 100,
          logistics_fee_total: (q.delivery * x.quantity) / 100,
          addons_total: (q.extra * x.quantity) / 100,
          grand_total: (q.total - discounts[i]) / 100,
          payment_method: method,
          ...measures,
          order_note: summary,
          invoice_type: invoice,
          invoice_details: {
            ...(invoice === 'individual'
              ? { tcNo: tax }
              : { companyName: v('company'), taxOffice: v('office'), taxNo: tax }),
            address: v('billing') || address,
            selection: {
              slug: x.slug,
              region: x.region,
              quantity: x.quantity,
              days: x.days,
              calorie: x.calorie,
              variant: x.variant,
              diet: x.diet,
              remove: x.remove,
              extras: x.extras,
            },
            consent: opt.terms,
          },
          coupon_code: discounts[i] ? code : null,
          discount_total: discounts[i] / 100,
        },
      }
    })
    const oid = v('oid')
    if (!/^LD[a-f0-9]{32}$/.test(oid)) return bad('Sipariş kodu geçersiz.')
    const sandbox = method === 'paytr' && opt.sandbox
    const fp = createHash('sha256')
      .update(JSON.stringify([lines, amount, method, sandbox]))
      .digest('hex')
    const ip = (
      process.env.LD_TEST_IP && sandbox
        ? process.env.LD_TEST_IP
        : req.headers.get('x-forwarded-for')?.split(',')[0] || req.headers.get('x-real-ip') || ''
    ).trim()
    if (method === 'paytr' && !isIP(ip)) return bad('Ödeme için IP bilgisi alınamadı.')
    const { data, error } = await db.rpc('ld05_create', {
      payload: { oid, fp, lines, amount, method, sandbox, coupon: code, email },
    })
    if (error) {
      console.error('[LD05]', error.code)
      return bad('Kayıt doğrulanamadı. Kuponu ve siparişlerini kontrol et.')
    }
    if (method === 'eft')
      return Response.json({
        numbers: data,
        iban: process.env.LD_IBAN,
        owner: process.env.LD_BANK_OWNER,
        amount,
      })
    const e = process.env,
      merchant_id = e.PAYTR_MERCHANT_ID!,
      test_mode = sandbox ? '1' : '0',
      user_basket = Buffer.from(
        JSON.stringify([['Leziz Diyet siparişi', (amount / 100).toFixed(2), 1]]),
      ).toString('base64')
    const base = e.LD_SITE_URL!.replace(/\/$/, '') + '/odeme/sonuc?ref=' + oid
    const paytr_token = createHmac('sha256', e.PAYTR_MERCHANT_KEY!)
      .update(
        merchant_id +
          ip +
          oid +
          email +
          amount +
          user_basket +
          '10TL' +
          test_mode +
          e.PAYTR_MERCHANT_SALT!,
      )
      .digest('base64')
    const result = await fetch('https://www.paytr.com/odeme/api/get-token', {
      method: 'POST',
      signal: AbortSignal.timeout(15000),
      body: new URLSearchParams({
        merchant_id,
        user_ip: ip,
        merchant_oid: oid,
        email,
        payment_amount: String(amount),
        user_basket,
        paytr_token,
        no_installment: '1',
        max_installment: '0',
        currency: 'TL',
        test_mode,
        user_name: name,
        user_phone: '0' + phone,
        user_address: lines[0].order.full_address,
        merchant_ok_url: base,
        merchant_fail_url: base,
        timeout_limit: '30',
        lang: 'tr',
        debug_on: '0',
      }),
    })
    const json = await result.json()
    if (result.ok && json.status === 'failed') {
      await db.rpc('ld05_finish', { ref: oid, paid: false, received: 0, istest: sandbox })
      return bad('PayTR işlemi başlatılamadı. Ödeme alınmadı. Ayarları kontrol edip sayfayı yenile.')
    }
    if (!result.ok || json.status !== 'success' || !json.token)
      return bad('PayTR bağlantısı kurulamadı. Ödeme bekleyen kaydın için destek al.')
    return Response.json({ token: json.token, oid })
  } catch {
    return bad(
      'Sipariş tamamlanamadı. Tarihi, adresi ve seçimlerini kontrol et. Tekrar denemeden önce siparişlerini kontrol et.',
    )
  }
}
