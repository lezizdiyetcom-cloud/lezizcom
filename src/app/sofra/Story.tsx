'use client'
import { useRef, useEffect } from 'react'
import Link from 'next/link'
import {
  ArrowDown,
  ArrowUpRight,
  Sunrise,
  Sun,
  Sunset,
  Cherry,
} from 'lucide-react'
const meals = [
  [Sunrise, 'Sabah', 'Lor peynirli omlet'],
  [Sun, 'Öğle', 'Tavuklu kinoa kasesi'],
  [Cherry, 'Ara öğün', 'Badem ve meyve'],
  [Sunset, 'Akşam', 'Fırında sebzeli balık'],
] as const
const scenes = [
  [
    'Günün menüsü',
    'Bugün ne',
    'yesem?',
    'Taze malzemelerle hazırlanan öğünlerin her sabah İstanbul’da kapında.',
    'Menüyü keşfet',
    '#ogunler',
  ],
  [
    'Örnek menü',
    'Bir gün,',
    'dört lezzet.',
    'Kahvaltıdan akşama, sofranda neler olacağına göz at.',
    'Paketleri gör',
    '#programlar',
  ],
  [
    'Sana özel',
    'Sen seç,',
    'biz pişirelim.',
    'Hedefini ve öğün tercihlerini paylaş. Paket sihirbazıyla sana uygun menüleri karşılaştır.',
    'Paket sihirbazı',
    '/paket-sihirbazi',
  ],
]
export default function Story() {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = root.current!
    let frame = 0
    function draw() {
      frame = 0
      const box = el.getBoundingClientRect()
      const t = Math.min(
        2,
        Math.max(
          0,
          (el.querySelector('aside')!.getBoundingClientRect().top - box.top) /
            (box.height / 3),
        ),
      )
      el.style.setProperty('--turn', -13 + 24 * Math.sin(t * 2.2) + 'deg')
      el.style.setProperty(
        '--size',
        String(1 - 0.24 * Math.sin((t * Math.PI) / 2)),
      )
      el.style.setProperty('--drift', -7 * Math.sin(t * Math.PI) + '%')
      el.dataset.scene = String(Math.round(t))
    }
    function scroll() {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    draw()
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('resize', scroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', scroll)
    }
  }, [])
  return (
    <div className="scenes" ref={root}>
      <aside aria-hidden="true">
        <svg className="sauce" viewBox="0 0 240 100">
          <path
            fill="currentColor"
            d="M0 0H240C206 32 190 6 156 23S114 9 103 31s8 45-11 45S94 20 66 32 42 77 0 75Z"
          />
        </svg>
        <div className="plate">
          <i />
          <b />
          <b />
          <b />
          <img src="/sofra.webp" alt="" fetchPriority="high" />
        </div>
        <div className="crumbs">
          <i />
          <i />
          <i />
        </div>
      </aside>
      {scenes.map(([label, first, last, desc, cta, url], i) => (
        <section key={label} id={['sofrada', 'ogunler', 'secim'][i]}>
          <div className="words">
            <small>
              0{i + 1}　/　{label}
            </small>
            <h1>
              {first}
              <br />
              <em>{last}</em>
            </h1>
            <p>{desc}</p>
            <Link href={url}>
              {cta}
              {i === 2 ? <ArrowUpRight size={19} /> : <ArrowDown size={19} />}
            </Link>
          </div>
          {i === 1 && (
            <div className="meals">
              {meals.map(([Icon, time, dish], j) => (
                <div key={time} style={{ transitionDelay: j * 70 + 'ms' }}>
                  <Icon size={25} />
                  <strong>{time}</strong>
                  {dish}
                </div>
              ))}
            </div>
          )}
        </section>
      ))}
      <nav aria-label="Sofra sahneleri">
        {scenes.map(([label], i) => (
          <a
            key={label}
            aria-label={label}
            href={'#' + ['sofrada', 'ogunler', 'secim'][i]}
          />
        ))}
      </nav>
    </div>
  )
}
