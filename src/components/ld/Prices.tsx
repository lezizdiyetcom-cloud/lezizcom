'use client'
import { useState } from 'react'
import { type Product, tl, variants, starting } from '@/lib/ld/engine'
import { field } from './styles'
export default function Prices({ list }: { list: Product[] }) {
  const [query, Q] = useState(''),
    [period, P] = useState(0),
    [page, S] = useState(0),
    [sort, T] = useState(false)
  const periods = [
    ...new Set(list.flatMap((p) => variants(p).flatMap((v) => v.tiers.map((t) => t.days)))),
  ].sort((a, b) => a - b)
  const options = (p: Product) =>
    variants(p)
      .map((v) => ({ ...v, tiers: v.tiers.filter((t) => !period || t.days === period) }))
      .filter((v) => v.tiers.length)
  const min = (p: Product) =>
    period
      ? Math.min(...options(p).flatMap((v) => v.tiers.map((t) => t.total_price / t.days)))
      : starting(p)
  const found = list.filter(
    (p) =>
      (p.title + ' ' + p.category)
        .toLocaleLowerCase('tr')
        .includes(query.trim().toLocaleLowerCase('tr')) && options(p).length,
  )
  if (sort) found.sort((a, b) => min(a) - min(b))
  return (
    <>
      <div className="mb-6 grid items-end gap-3 rounded-3xl bg-white p-5 text-sm sm:grid-cols-[1fr_160px_auto]">
        <label>
          Paket ara
          <input
            className={field}
            type="search"
            placeholder="Örneğin glutensiz"
            value={query}
            onChange={(e) => {
              Q(e.target.value)
              S(0)
            }}
          />
        </label>
        <label>
          Süre
          <select
            className={field}
            value={period}
            onChange={(e) => {
              P(+e.target.value)
              S(0)
            }}
          >
            <option value={0}>Tüm süreler</option>
            {periods.map((n) => (
              <option key={n} value={n}>
                {n} gün
              </option>
            ))}
          </select>
        </label>
        <button
          className="rounded-xl border border-ld-border p-3 aria-pressed:bg-ld-petrol aria-pressed:text-white"
          aria-pressed={sort}
          onClick={() => {
            T(!sort)
            S(0)
          }}
        >
          En düşük fiyat ↑
        </button>
      </div>
      <div className="mb-4 flex flex-wrap items-center justify-between text-sm font-bold">
        <span>{found.length} paket</span>
        <button
          className="underline"
          onClick={() => {
            Q('')
            S(0)
            P(0)
            T(false)
          }}
        >
          Filtreleri temizle
        </button>
      </div>
      <div key={page + query + period + String(sort)}>
        {found.slice(page * 6, page * 6 + 6).map((p) => (
          <details name="price" key={p.id} className="mb-2 rounded-2xl bg-white p-4 open:shadow-md">
            <summary className="flex cursor-pointer list-none items-center gap-3 text-sm font-bold sm:text-base">
              <img
                alt=""
                src={p.cover_image || '/leziz-hero.png'}
                className="size-12 rounded-xl object-cover"
              />
              <span className="flex-1">{p.title}</span>
              <span className="text-right text-ld-petrol">
                {tl(Math.round(min(p) * 100) / 100)}
                <small className="block font-normal">günlük başlangıç</small>
              </span>
              ⌄
            </summary>
            {options(p).map((v) => (
              <div key={v.code} className="mt-4">
                <h3 className="text-sm font-bold">{v.name}</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {v.tiers.map((t) => (
                    <a
                      key={t.days}
                      href={
                        '/paketler/' + p.slug + '?gun=' + t.days + '&menu=' + encodeURIComponent(v.code)
                      }
                      className="grow rounded-xl bg-ld-sky-soft p-3 text-xs leading-6 hover:bg-ld-amber"
                    >
                      <b>{t.days} gün ↗</b>
                      <br />
                      {tl(Math.round((t.total_price * 100) / t.days) / 100)} / gün
                      <strong className="block">{tl(t.total_price)}</strong>
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </details>
        ))}
      </div>
      {found.length > 6 && (
        <div className="mt-6 flex justify-center gap-2">
          {Array.from({ length: Math.ceil(found.length / 6) }, (_, i) => (
            <button
              key={i}
              className="size-10 rounded-full bg-white aria-pressed:bg-ld-petrol aria-pressed:text-white"
              aria-pressed={page === i}
              onClick={() => {
                S(i)
                window.scrollTo({ top: 0 })
              }}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </>
  )
}
