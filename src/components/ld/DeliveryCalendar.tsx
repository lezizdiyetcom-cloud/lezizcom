import { useState } from 'react'
import { ChevronLeft, ChevronRight, Clock3 } from 'lucide-react'
import { plus } from '@/lib/ld/calendar'
const fmt = (x: string, opts: Intl.DateTimeFormatOptions) =>
  new Date(x + 'T12:00:00Z').toLocaleDateString('tr-TR', { ...opts, timeZone: 'UTC' })
export default function DeliveryCalendar({
  available,
  start,
  now,
  index,
  choose,
  closed,
  mon,
}: {
  available: string[]
  start: string
  now: number
  index: number
  choose: (x: string) => void
  closed: string[]
  mon: boolean
}) {
  const local = new Date(now + 10800000),
    today = local.toISOString().slice(0, 10)
  const seconds = 86400 - ((Math.floor((now + 10800000) / 1000) + 43200) % 86400)
  const [page, set] = useState(start > plus(today, 20) ? 1 : 0)
  const last = available[available.length - 1]
  const first = plus(today, 21 * page)
  const full = (x: string) => fmt(x, { weekday: 'long', day: 'numeric', month: 'long' })
  return (
    <div>
      <input type="hidden" name={'start' + index} value={start} />
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ld-petrol-dark p-3 text-white">
        <div>
          <span className="flex items-center gap-2 text-xs font-bold text-ld-amber">
            <Clock3 size={16} />
            En erken başlangıç
          </span>
          <strong className="mt-1 block text-lg">{full(available[0])}</strong>
        </div>
        <div className="rounded-xl bg-white/10 px-4 py-2 text-xs">
          12.00’ye kalan · İstanbul
          <b className="block text-center text-lg tabular-nums text-ld-amber">
            {[seconds / 3600, (seconds / 60) % 60, seconds % 60]
              .map((n) => String(Math.floor(n)).padStart(2, '0'))
              .join(' : ')}
          </b>
        </div>
      </div>
      <div className="my-1 flex items-center justify-between font-bold">
        <button
          type="button"
          aria-label="Önceki üç hafta"
          disabled={!page}
          className="p-2 disabled:opacity-25"
          onClick={() => set(page - 1)}
        >
          <ChevronLeft />
        </button>
        {fmt(first, { month: 'long', year: 'numeric' })} –{' '}
        {fmt(plus(first, 20), { month: 'long', year: 'numeric' })}
        <button
          type="button"
          aria-label="Sonraki üç hafta"
          disabled={plus(first, 21) > last}
          className="p-2 disabled:opacity-25"
          onClick={() => set(page + 1)}
        >
          <ChevronRight />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {Array.from({ length: 21 }, (_, j) => {
          const x = plus(first, j),
            sun = new Date(x).getUTCDay() === 0,
            ok = available.includes(x)
          const why = closed.includes(x)
            ? 'Kapalı'
            : sun
              ? ok
                ? 'Cumartesi teslim'
                : 'Pazar başlangıcı kapalı'
              : !ok
                ? 'Başlangıca kapalı'
                : ''
          return (
            <button
              key={x}
              type="button"
              title={why || full(x)}
              aria-label={full(x) + ' ' + why}
              aria-pressed={x === start}
              disabled={!ok}
              onClick={() => choose(x)}
              className={
                'flex min-w-0 flex-col items-center rounded-lg border py-1.5 text-[10px] font-semibold transition sm:rounded-xl sm:text-xs ' +
                (x === start
                  ? 'border-ld-petrol bg-ld-petrol text-white shadow-md'
                  : sun && ok
                    ? 'border-amber-300 bg-amber-50 cursor-pointer hover:bg-amber-100 text-amber-900'
                    : ok
                      ? 'cursor-pointer border-ld-border hover:bg-ld-sky-soft'
                      : sun
                        ? 'border-amber-300 bg-amber-50 text-amber-800'
                        : 'border-transparent bg-slate-50 text-slate-400 line-through')
              }
            >
              {fmt(x, { weekday: 'short' })}
              <b className="my-0.5 text-base sm:text-xl">{Number(x.slice(-2))}</b>
              {fmt(x, { month: 'short' })}
            </button>
          )
        })}
      </div>
      {new Date(start).getUTCDay() === 0 && available.includes(start) ? (
        <div
          role="status"
          className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm leading-6 text-amber-950"
        >
          <b>Önemli teslimat bilgisi</b>
          <br />
          Pazar günü kurye dağıtımı yapılmıyor. İlk menün <strong>
            {full(plus(start, -1))} sabahı
          </strong>{' '}
          teslim edilecek. Paket süren pazar günü başlar.
        </div>
      ) : (
        <p className="mt-3 text-xs leading-5">
          {mon && 'Bu paket yalnız pazartesi başlar. '}Pazar teslimat yok. “Her gün” planında pazar
          öğününü cumartesi gönderiyoruz.
        </p>
      )}
    </div>
  )
}
