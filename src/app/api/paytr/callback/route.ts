import { createHmac, timingSafeEqual } from 'node:crypto'
import { catalogDb } from '@/lib/ld/catalog'
export async function POST(req: Request) {
  const no = () => new Response('INVALID', { status: 400 })
  try {
    const f = await req.formData(),
      v = (k: string) => String(f.get(k) || ''),
      ref = v('merchant_oid'),
      status = v('status'),
      raw = v('total_amount')
    const key = process.env.PAYTR_MERCHANT_KEY,
      salt = process.env.PAYTR_MERCHANT_SALT
    if (
      !key ||
      !salt ||
      !/^LD[a-f0-9]{32}$/.test(ref) ||
      !['success', 'failed'].includes(status) ||
      !/^\d+$/.test(raw)
    )
      return no()
    const expected = createHmac('sha256', key)
      .update(ref + salt + status + raw)
      .digest()
    const hash = Buffer.from(v('hash'), 'base64')
    if (hash.length !== expected.length || !timingSafeEqual(hash, expected)) return no()
    const { error } = await catalogDb().rpc('ld05_finish', {
      ref,
      paid: status === 'success',
      received: Number(raw),
      istest: v('test_mode') === '1',
    })
    if (error) throw error
    return new Response('OK')
  } catch {
    return new Response('RETRY', { status: 500 })
  }
}
