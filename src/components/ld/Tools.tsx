'use client'
import { useState, useEffect, useRef } from 'react'
import { ArrowUp, Cookie, Phone, MessageCircle } from 'lucide-react'
const key = 'ld.cookies.v2'
function choose(value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {}
  window.dispatchEvent(new CustomEvent(key, { detail: value }))
}
export function useMaps() {
  const [consent, set] = useState('loading')
  useEffect(() => {
    const read = () => {
      try {
        set(localStorage.getItem(key) || '')
      } catch {
        set('')
      }
    }
    const handle = (e: Event) => set((e as CustomEvent<string>).detail)
    read()
    window.addEventListener(key, handle)
    window.addEventListener('storage', read)
    return () => {
      window.removeEventListener(key, handle)
      window.removeEventListener('storage', read)
    }
  }, [])
  return consent
}
export function Progress() {
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const draw = () => {
      const height = document.documentElement.scrollHeight - innerHeight
      if (bar.current)
        bar.current.style.transform =
          'scaleX(' + Math.max(0, Math.min(1, scrollY / Math.max(height, 1))) + ')'
    }
    const observer = new ResizeObserver(draw)
    observer.observe(document.body)
    draw()
    window.addEventListener('scroll', draw, { passive: true })
    window.addEventListener('resize', draw)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', draw)
      window.removeEventListener('resize', draw)
    }
  }, [])
  return (
    <div aria-hidden className="h-1 bg-white/10">
      <div
        ref={bar}
        style={{
          transform: 'scaleX(0)',
          background: 'linear-gradient(90deg,#ee6260,#ffcb4b,#28cd96,#56bcff)',
        }}
        className="h-full origin-left transition-transform duration-200"
      />
    </div>
  )
}
export function Dock() {
  const value = useMaps(),
    [edit, E] = useState(false),
    [up, U] = useState(false)
  useEffect(() => {
    const fn = () => U(scrollY > 360)
    fn()
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])
  const pill = 'flex items-center gap-2 rounded-full p-3 shadow-lg min-[1480px]:pr-5'
  return (
    <>
      <div className="fixed bottom-4 right-3 z-40 flex items-end gap-2 text-xs font-bold text-white md:flex-col">
        {up && (
          <button
            aria-label="Yukarı çık"
            className="rounded-full bg-ld-amber p-3 text-ld-petrol-dark shadow-lg"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <ArrowUp size={19} />
          </button>
        )}
        <a href="tel:+905301565287" aria-label="Hemen ara" className={pill + ' bg-ld-petrol-dark'}>
          <Phone size={18} />
          <span className="hidden min-[1480px]:inline">Hemen ara</span>
        </a>
        <a href="https://wa.me/905301565287" aria-label="WhatsApp" className={pill + ' bg-emerald-700'}>
          <MessageCircle size={18} />
          <span className="hidden min-[1480px]:inline">WhatsApp</span>
        </a>
      </div>
      <div className="fixed bottom-4 left-3 z-40 max-w-[min(330px,calc(100vw-24px))] text-xs text-ld-petrol-dark max-md:has-[section]:bottom-18">
        {edit || value === '' ? (
          <section className="rounded-2xl border border-ld-border bg-white p-4 shadow-xl">
            <b className="flex items-center gap-2 text-sm">
              <Cookie size={18} />
              Çerez tercihlerin
            </b>
            <p className="my-2 leading-5">
              Sepet ve oturum için zorunlu çerezler kullanıyoruz. Onay verirsen üçüncü taraf içerikleri
              de yüklenir. Tercihini dilediğinde değiştirebilirsin.
            </p>
            <div className="flex flex-wrap gap-2 font-bold">
              {['Reddet', 'Yalnızca gerekli', 'Kabul et'].map((x, j) => (
                <button
                  key={x}
                  className="rounded-lg border px-2 py-2 last:bg-ld-petrol last:text-white"
                  onClick={() => {
                    choose(['no', 'essential', 'yes'][j])
                    E(false)
                  }}
                >
                  {x}
                </button>
              ))}
            </div>
          </section>
        ) : (
          <button
            aria-label="Çerez tercihleri"
            onClick={() => E(true)}
            className="rounded-full bg-white p-2.5 shadow-lg"
          >
            <Cookie size={20} />
          </button>
        )}
      </div>
    </>
  )
}
export function MapPanel({ address }: { address: string }) {
  const maps = useMaps()
  const [once, set] = useState(false)
  useEffect(() => set(false), [maps])
  return (
    <div className="grid min-h-72 place-items-center overflow-hidden rounded-3xl bg-ld-sky-soft">
      {maps === 'yes' || once ? (
        <iframe
          className="size-full min-h-80 border-0"
          title="Leziz Diyet Maltepe"
          loading="lazy"
          src={'https://www.google.com/maps?q=' + encodeURIComponent(address) + '&output=embed'}
        />
      ) : (
        <div className="p-8 text-center">
          <h2 className="font-serif text-3xl">Maltepe, İstanbul</h2>
          <p className="my-4">{address}</p>
          <button
            className="rounded-xl bg-ld-petrol p-3 text-sm font-bold text-white"
            onClick={() => set(true)}
          >
            Google Haritalar’ı bu kez göster
          </button>
        </div>
      )}
    </div>
  )
}
