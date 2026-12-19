export const plans = {
  every_day_sat_double: 'Her gün · Pazar paketi cumartesi gelir',
  except_sunday: 'Pazar hariç',
  weekdays_only: 'Hafta içi',
}
export type Plan = keyof typeof plans
export type Dates = { now: number; first: string; closed: string[] }
export function plus(date: string, n: number) {
  return new Date(Date.parse(date + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10)
}
const dow = (date: string) => new Date(date + 'T00:00:00Z').getUTCDay()
export function earliest(now = new Date()) {
  const local = new Date(now.getTime() + 10800000)
  return plus(local.toISOString().slice(0, 10), local.getUTCHours() < 12 ? 1 : 2)
}
export function starts({ first, closed }: Dates, plan: Plan, mon: boolean) {
  return Array.from({ length: 42 }, (_, i) => plus(first, i)).filter(
    (x) =>
      !closed.includes(x) &&
      (dow(x) !== 0 ||
        (plan === 'every_day_sat_double' && plus(x, -1) >= first && !closed.includes(plus(x, -1)))) &&
      (!mon || dow(x) === 1) &&
      (plan !== 'weekdays_only' || dow(x) !== 6),
  )
}
export function schedule(start: string, plan: Plan, days: number, qty: number, closed: string[]) {
  let left = days,
    end = start
  const deliveries: { date: string; count: number }[] = []
  if (dow(start) === 0) {
    const saturday = plus(start, -1)
    if (plan !== 'every_day_sat_double' || closed.includes(start) || closed.includes(saturday))
      throw Error('Geçersiz pazar başlangıcı')
    deliveries.push({ date: saturday, count: qty })
    left--
  }
  for (let i = 0; i < 730 && left; i++) {
    const day = plus(start, i),
      w = dow(day)
    if (closed.includes(day) || !w || (w === 6 && plan === 'weekdays_only')) continue
    const double =
      w === 6 && plan === 'every_day_sat_double' && left > 1 && !closed.includes(plus(day, 1))
    const count = double ? 2 : 1
    deliveries.push({ date: day, count: qty * count })
    left -= count
    end = double ? plus(day, 1) : day
  }
  if (left) throw Error('Takvim oluşturulamadı.')
  return { deliveries, end }
}
