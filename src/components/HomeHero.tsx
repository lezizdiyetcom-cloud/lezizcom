'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  ArrowRight,
  Pause,
  Play,
  ChevronLeft,
  ChevronRight,
  Clock,
  Leaf,
  Headphones,
  ShieldCheck,
} from 'lucide-react'

export interface HeroSlideItem {
  id: number | string
  badge_text?: string | null
  title: string
  subtitle?: string | null
  price_highlight?: string | null
  button_text?: string | null
  button_url?: string | null
  media_url?: string | null
}

const intro: HeroSlideItem = {
  id: 'intro',
  badge_text: 'Leziz Diyet mutfağından',
  title: 'Günün menüsü her sabah kapında.',
  subtitle: 'Öğünlerini şeflerimiz hazırlasın. Sen kalorini, paketini ve teslimat günlerini seç.',
  button_text: 'Paketleri keşfet',
  button_url: '/paketler',
}

const goals = [
  ['Kilo verme', 'diyet'],
  ['Glutensiz', 'glutensiz'],
  ['Detoks', 'detoks'],
  ['Ofis', 'ofis'],
  ['Sporcu', 'sporcu'],
]

const services = [
  [Leaf, 'Günlük üretim'],
  [Clock, 'Soğuk zincir teslimat'],
  [Headphones, 'Diyetisyen desteği'],
  [ShieldCheck, 'Güvenli ödeme'],
] as const

export default function HomeHero({ slides }: { slides?: HeroSlideItem[] }) {
  const list = [intro, ...(slides ?? [])]
  const [index, setIndex] = useState(0)
  const [failed, setFailed] = useState('')
  const i = index % list.length
  const [paused, pause] = useState(false)
  useEffect(() => {
    pause(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])
  useEffect(() => {
    if (paused || list.length < 2) return
    const timer = setInterval(() => {
      if (!document.hidden) setIndex((n) => (n + 1) % list.length)
    }, 6000)
    return () => clearInterval(timer)
  }, [paused, list.length, index])
  const move = (step: number) => setIndex((n) => (n + step + list.length) % list.length)

  return (
    <section aria-label="Leziz Diyet paketleri">
      <div className="ld-film relative isolate flex flex-col overflow-hidden">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          {list.map((slide, j) => {
            const src = slide.media_url?.trim() || '',
              custom = !!src && src !== failed
            return (
              <Image
                key={slide.id}
                data-current={j === i}
                src={custom ? src : '/leziz-hero.png'}
                alt=""
                fill
                preload={j === 0}
                sizes="100vw"
                unoptimized={custom}
                onError={() => {
                  if (custom) setFailed(src)
                }}
                className={
                  custom ? 'ld-photo ld-meal object-cover' : 'ld-photo object-cover object-[92%_50%]'
                }
              />
            )
          })}
          <div className="ld-shade absolute inset-0" />
        </div>

        <div className="mx-auto flex w-full max-w-7xl items-center px-5 pb-8 pt-[48vw] sm:px-6 sm:pt-64 lg:min-h-[clamp(555px,40vw,700px)] lg:py-14">
          <div className="w-full lg:w-[50%]">
            <div className="grid" onFocus={() => pause(true)}>
              {list.map((slide, j) => {
                const Heading = j === 0 ? 'h1' : 'h2'
                return (
                  <div
                    key={slide.id}
                    className="ld-caption"
                    data-current={i === j}
                    inert={i !== j}
                    aria-hidden={i !== j}
                  >
                    <div>
                      <p className="flex items-center gap-3 text-xs font-bold tracking-widest text-amber-200 uppercase before:h-px before:w-9 before:bg-ld-coral">
                        {slide.badge_text || intro.badge_text}
                      </p>
                      <Heading className="mt-5 font-serif text-[clamp(2.15rem,4.45vw,4.35rem)] leading-[1.05] font-semibold tracking-tight text-balance text-white">
                        {j === 0 ? (
                          <>
                            Günün menüsü <em className="block text-amber-200">her sabah kapında.</em>
                          </>
                        ) : (
                          slide.title
                        )}
                      </Heading>
                      <p className="mt-5 max-w-md text-base leading-7 text-white/90 sm:text-lg">
                        {slide.subtitle || intro.subtitle}
                      </p>
                      {slide.price_highlight && (
                        <p className="mt-4 text-lg font-bold text-amber-200">{slide.price_highlight}</p>
                      )}
                    </div>

                    <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-bold">
                      <Link
                        href={slide.button_url || '/paketler'}
                        className="inline-flex items-center gap-3 rounded-full bg-ld-amber px-5 py-4 text-ld-ink transition hover:brightness-110"
                      >
                        {slide.button_text || intro.button_text} <ArrowRight size={18} />
                      </Link>
                      <Link
                        href="/paket-sihirbazi"
                        className="py-3 text-white underline underline-offset-4"
                      >
                        Paket sihirbazı
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
            <nav
              aria-label="Hedefine göre seç"
              className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold text-white/90"
            >
              {goals.map(([label, key]) => (
                <Link key={key} href={'/paketler?kategori=' + key} className="py-2 hover:underline">
                  {label}
                </Link>
              ))}
            </nav>

            {list.length > 1 && (
              <div className="mt-4 flex items-center gap-3 text-white">
                <button
                  type="button"
                  aria-label="Önceki slayt"
                  onClick={() => move(-1)}
                  className="rounded-full border border-white/50 hover:bg-white/15 p-2.5"
                >
                  <ChevronLeft />
                </button>
                <button
                  type="button"
                  aria-label={paused ? 'Oynat' : 'Duraklat'}
                  onClick={() => pause(!paused)}
                  className="p-2"
                >
                  {paused ? <Play size={18} /> : <Pause size={18} />}
                </button>
                <span className="text-sm tabular-nums">
                  {i + 1} / {list.length}
                </span>
                <button
                  type="button"
                  aria-label="Sonraki slayt"
                  onClick={() => move(1)}
                  className="rounded-full border border-white/50 hover:bg-white/15 p-2.5"
                >
                  <ChevronRight />
                </button>
                <div className="ml-1 flex min-w-0 flex-1 gap-1">
                  {list.map((x, n) => (
                    <button
                      key={x.id}
                      type="button"
                      onClick={() => setIndex(n)}
                      aria-label={'Slayt ' + (n + 1)}
                      aria-pressed={n === i}
                      className="group flex h-10 min-w-0 max-w-12 flex-1 items-center"
                    >
                      <span className="h-0.5 w-full rounded-full bg-white/35 group-hover:bg-white group-aria-pressed:bg-amber-300" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-2 px-4 py-4 lg:grid-cols-4">
        {services.map(([Icon, label]) => (
          <li
            key={label}
            className="group rounded-2xl p-4 transition duration-300 motion-safe:hover:-translate-y-1 hover:bg-ld-petrol hover:text-white flex flex-col items-center justify-center gap-2 text-center text-xs font-semibold text-ld-petrol-dark sm:flex-row sm:text-sm"
          >
            <Icon
              className="transition duration-300 group-hover:text-ld-amber motion-safe:group-hover:scale-125 motion-safe:group-hover:-rotate-12"
              size={24}
              strokeWidth={1.6}
            />{' '}
            {label}
          </li>
        ))}
      </ul>
    </section>
  )
}
