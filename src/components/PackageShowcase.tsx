'use client'
import Link from 'next/link'
import { useState } from 'react'
import Rail from './ld/Rail'
import { Star, ArrowUpRight } from 'lucide-react'
import { Cover } from './ld/Controls'
import { available, starting, tl, type Product } from '@/lib/ld/engine'
export type ShowcasePackage = Product
const quick: Record<string, string> = {
  diyet: 'Diyet Paketleri',
  glutensiz: 'Glutensiz Paketler',
  detoks: 'Detoks Paketleri',
  ofis: 'Ofis Paketleri',
  sporcu: 'Sporcu Paketleri',
}
export default function PackageShowcase({
  packages = [],
  issue = '',
  all = false,
  initial = '',
}: {
  issue?: string
  packages?: Product[]
  all?: boolean
  initial?: string
}) {
  const list = packages
    .filter(available)
    .map((p) => (Number(p.woo_id) === 2136 ? { ...p, is_popular: true } : p))
  const tags = (p: Product) =>
    p.leziz_options.categories?.length ? p.leziz_options.categories : [p.category || 'Diğer']
  const categories = ['Tümü', ...new Set(list.flatMap(tags))]
  const [filter, choose] = useState(quick[initial] ?? 'Tümü')
  const active = categories.includes(filter) ? filter : 'Tümü'
  const [sort, order] = useState('default')
  const results = list.filter((p) => active === 'Tümü' || tags(p).includes(active))
  if (sort === 'price') results.sort((a, b) => starting(a) - starting(b))
  if (sort === 'popular') results.sort((a, b) => Number(b.is_popular) - Number(a.is_popular))
  const Heading = all ? 'h1' : 'h2'
  const cards = results.map((p) => (
    <Link
      key={p.id}
      href={'/paketler/' + p.slug}
      className={
        'ld-outline group flex min-w-0 flex-col overflow-hidden rounded-3xl bg-white text-ld-ink shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl ' +
        (p.is_popular ? 'ld-featured' : '')
      }
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-ld-sky-soft">
        <Cover url={p.cover_image} title={p.title} />
        <span className="absolute top-4 left-4 rounded-full bg-black/65 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
          {p.category}
        </span>
        {p.is_popular && (
          <span className="absolute right-4 bottom-4 flex items-center gap-1 rounded-full bg-ld-amber px-3 py-1.5 text-xs font-bold text-black">
            <Star size={13} fill="currentColor" />
            Popüler
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-semibold text-ld-petrol">{p.meal_count_text}</p>
        <h3 className="my-2 font-serif text-2xl font-semibold">{p.title}</h3>
        <p className="mb-5 line-clamp-3 text-sm leading-6 text-ld-muted">{p.short_description}</p>
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-ld-border pt-4 text-ld-petrol">
          <div>
            <p className="text-xs">Günlük başlangıç</p>
            <b className="text-xl">{tl(starting(p))}</b>
          </div>
          <span className="flex items-center gap-1 rounded-full bg-ld-petrol px-4 py-3 text-xs font-bold text-white">
            İncele <ArrowUpRight size={17} />
          </span>
        </div>
      </div>
    </Link>
  ))
  return (
    <section
      className={all ? 'bg-ld-cream py-12 text-ld-petrol-dark' : 'bg-ld-petrol-dark py-16 text-white'}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p
              className={
                'flex items-center gap-3 text-xs font-bold tracking-widest uppercase before:h-px before:w-8 before:bg-current ' +
                (all ? 'text-ld-petrol' : 'text-ld-amber')
              }
            >
              Beslenme programlarımız
            </p>
            <Heading className="mt-3 font-serif text-4xl font-semibold tracking-tight">
              {all ? 'Paketler' : 'Yaşam tarzına uygun paketi seç'}
            </Heading>
          </div>
          {all && (
            <select
              className="rounded-full border border-ld-border bg-white px-4 py-3 text-sm font-semibold"
              aria-label="Paket sıralaması"
              value={sort}
              onChange={(e) => order(e.target.value)}
            >
              <option value="default">Önerilen sıra</option>
              <option value="popular">Önce popüler</option>
              <option value="price">Artan günlük fiyat</option>
            </select>
          )}
          {!all && (
            <Link
              href="/paketler"
              className="flex items-center gap-2 rounded-full bg-ld-amber px-5 py-3 text-sm font-bold text-ld-ink hover:brightness-110"
            >
              Tüm paketleri gör <ArrowUpRight size={18} />
            </Link>
          )}
        </div>
        <div className="mt-6 mb-3 flex gap-2 overflow-x-auto pb-3 [scrollbar-width:thin] lg:flex-wrap">
          {categories.map((cat) => (
            <button
              type="button"
              key={cat}
              aria-pressed={active === cat}
              onClick={() => choose(cat)}
              className="shrink-0 cursor-pointer rounded-full border border-current/20 px-4 py-2.5 text-xs font-semibold transition hover:border-amber-400 aria-pressed:border-ld-amber aria-pressed:bg-ld-amber aria-pressed:text-ld-ink"
            >
              {cat}
            </button>
          ))}
        </div>
        {!results.length && <p role="status">{issue || 'Şu anda listelenecek paket bulunamadı.'}</p>}
        {all ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{cards}</div>
        ) : (
          <Rail name="Paketler" key={active}>
            {cards}
          </Rail>
        )}
      </div>
    </section>
  )
}
