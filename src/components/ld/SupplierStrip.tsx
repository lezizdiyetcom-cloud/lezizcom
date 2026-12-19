'use client'
import { useState } from 'react'
import { ArrowUpRight, Pause, Play } from 'lucide-react'
import type { Supplier } from './Suppliers'
function Mark({ item }: { item: Supplier }) {
  const [broken, B] = useState(false)
  return (
    <div className="grid h-24 w-full place-items-center">
      {broken || !item.logo ? (
        <b>{item.name}</b>
      ) : (
        <img
          className="h-20 w-36 max-w-full object-contain transition-transform duration-500 motion-safe:group-hover:scale-110 motion-safe:group-focus:scale-110"
          src={item.logo}
          alt={item.name}
          onError={() => B(true)}
        />
      )}
    </div>
  )
}
export default function SupplierStrip({ items, detail }: { items: Supplier[]; detail: boolean }) {
  const [paused, P] = useState(false)
  if (detail)
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((x) => (
          <article
            key={x.id}
            id={'marka-' + x.id}
            tabIndex={0}
            className="ld-outline group scroll-mt-40 rounded-3xl bg-white p-6 shadow-sm"
          >
            <Mark item={x} />
            <div className="mt-4 border-t border-ld-border pt-5">
              <p className="text-xs font-semibold text-ld-petrol">{x.category}</p>
              <h2 className="my-2 font-serif text-2xl font-bold">{x.name}</h2>
              <p className="text-sm leading-6 text-ld-muted">{x.text}</p>
            </div>
          </article>
        ))}
      </div>
    )
  return (
    <section aria-label="Tedarikçilerimiz" className="bg-white py-14 text-ld-petrol-dark">
      <div className="mx-auto max-w-7xl px-5">
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <h2 className="mr-auto font-serif text-3xl font-bold">Mutfağımızdaki markalar</h2>
          <a href="/tedarikcilerimiz" className="flex items-center gap-2 text-sm font-semibold">
            Tedarikçilerimizi tanı <ArrowUpRight size={18} />
          </a>
          <button
            aria-label={paused ? 'Logoları oynat' : 'Logoları durdur'}
            onClick={() => P(!paused)}
            className="rounded-full border border-current/25 p-3"
          >
            {paused ? <Play size={16} /> : <Pause size={16} />}
          </button>
        </div>
        <div className="ld-track" data-stop={paused || items.length < 6}>
          <div className="ld-belt" style={{ animationDuration: items.length * 3 + 's' }}>
            {[0, 1].map((i) => (
              <div className="ld-row" key={i} aria-hidden={!!i}>
                {items.map((x) => (
                  <a
                    href={'/tedarikcilerimiz#marka-' + x.id}
                    key={x.id}
                    tabIndex={i ? -1 : 0}
                    className="ld-outline group grid w-40 shrink-0 place-items-center rounded-2xl border border-ld-border bg-white p-4 sm:w-48"
                  >
                    <Mark item={x} />
                  </a>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
