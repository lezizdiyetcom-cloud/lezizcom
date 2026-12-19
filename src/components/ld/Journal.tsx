import { written } from '@/lib/ld/content'
import { ArrowUpRight, Clock3 } from 'lucide-react'
import Rail from './Rail'
export default async function Journal({ home = false }: { home?: boolean }) {
  const articles = await written()
  if (!articles.length) return null
  const cards = articles.slice(0, home ? 6 : undefined).map((a) => (
    <a
      href={'/blog/' + a.slug}
      key={a.slug}
      className="group flex min-w-0 flex-col overflow-hidden rounded-3xl border border-ld-border bg-white"
    >
      <div className="aspect-[16/10] overflow-hidden">
        <img
          className="size-full object-cover transition duration-500 group-hover:scale-105"
          src={a.image}
          alt=""
          loading="lazy"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-2 text-xs font-bold text-ld-petrol">
          <span className="mr-auto rounded-full bg-ld-sky-soft px-3 py-2">{a.category}</span>
          <Clock3 size={14} />
          {a.minutes} dk
        </div>
        <h3 className="my-3 font-serif text-2xl font-semibold">{a.title}</h3>
        <p className="mb-5 text-sm leading-6 text-ld-muted">{a.lead}</p>
        <span className="mt-auto flex items-center gap-2 text-sm font-bold">
          Yazıyı oku <ArrowUpRight size={16} />
        </span>
      </div>
    </a>
  ))
  return home ? (
    <section className="bg-ld-cream text-ld-petrol-dark">
      <div className="mx-auto max-w-7xl px-5 py-16">
        <p className="text-xs font-bold uppercase tracking-widest">Leziz Blog</p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-serif text-4xl font-semibold">Sofra günlüğü</h2>
          <a className="rounded-full border px-5 py-3 text-sm font-bold" href="/blog">
            Tüm yazılar ↗
          </a>
        </div>
        <Rail name="Blog">{cards}</Rail>
      </div>
    </section>
  ) : (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{cards}</div>
  )
}
