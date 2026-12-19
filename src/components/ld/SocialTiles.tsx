'use client'
import { Heart, ArrowUpRight } from 'lucide-react'
import { useMaps } from './Tools'
const url = 'https://www.instagram.com/lezizdiyet/'
export default function SocialTiles({ feed }: { feed: { href: string; img?: string; alt: string }[] }) {
  const posts = useMaps() === 'yes' ? feed : []
  const tiles = posts.length
    ? posts
    : [2136, 2235, 2240, 2231, 2142, 2887].map((n) => ({
        href: url,
        img: '/ld5/' + n + '.webp',
        alt: 'Leziz Diyet mutfağından',
      }))
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 text-ld-petrol-dark">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
        <div>
          <a href={url} className="text-sm font-bold">
            @lezizdiyet
          </a>
          <h2 className="mt-2 font-serif text-4xl font-semibold">
            {posts.length ? 'Instagram’da son gönderiler' : 'Mutfaktan kareler'}
          </h2>
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-full bg-ld-petrol px-5 py-3 text-sm font-bold text-white"
        >
          Instagram’da takip et <ArrowUpRight size={16} />
        </a>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:gap-4 lg:grid-cols-6">
        {tiles.map((x, i) => (
          <a
            key={i}
            href={x.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative aspect-square overflow-hidden rounded-2xl"
          >
            <img
              alt={x.alt}
              loading="lazy"
              className="size-full object-cover transition duration-500 group-hover:scale-110"
              src={x.img}
            />
            <span className="absolute inset-0 grid place-content-center justify-items-center gap-1 bg-black/45 text-xs font-bold text-white opacity-0 transition group-hover:opacity-100 group-focus:opacity-100">
              <Heart />
              {posts.length ? 'Gönderiyi aç' : 'Profili aç'}
            </span>
          </a>
        ))}
      </div>
      <p className="mt-4 text-sm text-ld-muted">
        Son gönderileri görmek, beğenmek ve yorum yapmak için{' '}
        <a className="font-bold underline" href={url}>
          Instagram’a git.
        </a>
      </p>
    </section>
  )
}
