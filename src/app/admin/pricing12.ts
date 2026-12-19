import { quote, variants, type Catalog, type Selection } from '@/lib/ld/engine'
import { plus, schedule, starts, type Dates, type Plan } from '@/lib/ld/calendar'
export function calculate(data: Catalog, s: Selection, base?: string) {
  const p = data.products.find((p) => p.slug === s.slug)!
  const v = variants(p).find((v) => v.code === s.variant)!
  if (!Number.isInteger(s.days) || s.days < 1 || s.days > 365) throw Error()
  if (!base) return quote(data, s)
  const amount = Number(base)
  if (
    !Number.isFinite(amount) ||
    amount <= 0 ||
    amount >= 1e7 ||
    Math.abs(amount * 100 - Math.round(amount * 100)) > 0.00001
  )
    throw Error()
  const tiers = [{ days: s.days, total_price: amount }]
  const product = { ...p, leziz_options: { ...p.leziz_options, office_variants: [{ ...v, tiers }] } }
  return quote({ ...data, products: [product] }, s)
}
export function datesFor(
  cal: Dates,
  plan: Plan,
  monday: boolean,
  excluded: number[],
  days: number,
  selected?: string,
) {
  const closed = new Set(cal.closed)
  if (!Array.isArray(excluded) || excluded.some((n) => !Number.isInteger(n) || n < 1 || n > 6)) throw Error()
  if (excluded.length)
    for (let i = 0; i < 780; i++) {
      const day = plus(cal.first, i)
      if (excluded.includes(new Date(day + 'T00:00:00Z').getUTCDay())) closed.add(day)
    }
  const blocked = [...closed]
  const possible = starts({ ...cal, closed: blocked }, plan, monday)
  const start = selected && possible.includes(selected) ? selected : possible[0]
  if (!start || !Number.isInteger(days) || days < 1 || days > 365) throw Error()
  return { possible, start, ...schedule(start, plan, days, 1, blocked) }
}
export const phone = (s: string) => s.replace(/\D/g, '').replace(/^(?:0090|90|0)(?=5\d{9}$)/, '')
