'use client'
import { ChevronDown, ArrowUpRight } from 'lucide-react'
import { useState, useEffect } from 'react'
import Link from 'next/link'
export default function NavPackages({ close }: { close: () => void }) {
  const [open, S] = useState(false),
    [data, D] = useState<{ slug: string; title: string; cover_image: string }[]>([])
  useEffect(() => {
    if (open && !data.length)
      fetch('/api/vitrin')
        .then((r) => r.json())
        .then(D)
        .catch(() => {})
  }, [open])
  const end = () => {
    S(false)
    close()
  }
  return (
    <div
      className="relative"
      onKeyDown={(e) => {
        if (e.key === 'Escape') S(false)
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) S(false)
      }}
      onMouseEnter={() => {
        if (matchMedia('(hover:hover) and (min-width:1160px)').matches) S(true)
      }}
      onMouseLeave={(e) => {
        if (matchMedia('(hover:hover) and (min-width:1160px)').matches) S(false)
      }}
    >
      <div className="flex items-center gap-1 text-xs font-semibold xl:text-sm">
        <Link href="/paketler" onClick={end} className="py-3">
          Paketlerimiz
        </Link>
        <button
          type="button"
          aria-expanded={open}
          aria-label="Paket menüsü"
          className="cursor-pointer py-3 pr-2"
          onClick={(e) => {
            if (e.detail && matchMedia('(hover:hover) and (min-width:1160px)').matches) S(true)
            else S(!open)
          }}
        >
          <ChevronDown size={16} />
        </button>
      </div>
      {open && (
        <div className="z-50 w-full rounded-2xl bg-white p-2 text-sm text-ld-petrol-dark shadow-xl min-[1160px]:absolute min-[1160px]:left-0 min-[1160px]:w-80">
          {data.map((x) => (
            <Link
              key={x.slug}
              href={'/paketler/' + x.slug}
              onClick={end}
              className="flex items-center gap-3 rounded-xl p-2 font-semibold hover:bg-ld-cream"
            >
              <img
                alt=""
                className="size-10 rounded-lg object-cover"
                src={x.cover_image || '/leziz-hero.png'}
              />
              {x.title}
            </Link>
          ))}
          <Link
            onClick={end}
            href="/paketler"
            className="flex justify-between rounded-xl bg-ld-petrol p-3 font-bold text-white"
          >
            Tüm paketleri gör
            <ArrowUpRight size={17} />
          </Link>
        </div>
      )}
    </div>
  )
}
