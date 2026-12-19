import 'server-only'
import { catalogDb } from './catalog'
import { earliest } from './calendar'
export async function dates() {
  const { data, error } = await catalogDb()
    .from('calendar_blocks')
    .select('blocked_date')
    .in('block_type', ['holiday', 'quota_full'])
    .gte('blocked_date', earliest())
  if (error) throw Error('Takvim alınamadı.')
  const now = Date.now()
  return { now, first: earliest(new Date(now)), closed: data.map((x) => String(x.blocked_date)) }
}
export function options() {
  const e = process.env
  const iban = e.LD_IBAN?.replace(/\s/g, '').toUpperCase() || ''
  const sandbox = e.PAYTR_TEST_MODE !== '0'
  return {
    eft: !!(e.LD_BANK_OWNER && /^TR\d{24}$/.test(iban)),
    paytr: !!(
      e.PAYTR_MERCHANT_ID &&
      e.PAYTR_MERCHANT_KEY &&
      e.PAYTR_MERCHANT_SALT &&
      e.LD_SITE_URL?.startsWith('https://')
    ),
    sandbox,
    terms: e.LD_TERMS_URL?.startsWith('https://') ? e.LD_TERMS_URL : '',
    privacy: e.LD_PRIVACY_URL?.startsWith('https://') ? e.LD_PRIVACY_URL : '',
  }
}
