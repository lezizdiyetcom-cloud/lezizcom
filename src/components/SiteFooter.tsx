'use client'
import Link from 'next/link'
import { useState } from 'react'
import { ArrowUpRight, Mail, MapPin, Phone, MessageCircle, ChevronRight } from 'lucide-react'
const columns = [
  [
    'Paketlerimiz',
    ['Dengeli beslenme', '/paketler/kilo-verme-dengeli-beslenme'],
    ['Glutensiz', '/paketler?kategori=glutensiz'],
    ['Ofis', '/paketler?kategori=ofis'],
    ['Sporcu', '/paketler?kategori=sporcu'],
    ['Detoks', '/paketler?kategori=detoks'],
    ['Tüm paketler', '/paketler'],
  ],
  [
    'Leziz Diyet',
    ['Hakkımızda', '/hakkimizda'],
    ['Tedarikçilerimiz', '/tedarikcilerimiz'],
    ['Fiyatlarımız', '/fiyatlarimiz'],
    ['Sofra günlüğü', '/blog'],
    ['Sık sorulan sorular', '/#sss'],
    ['İletişim', '/iletisim'],
  ],
  [
    'Hızlı erişim',
    ['Kalori hesapla', '/kalori-hesaplama'],
    ['Paket sihirbazı', '/paket-sihirbazi'],
    ['Hesabım', '/hesabim'],
    ['Sepetim', '/sepet'],
  ],
] as const
export default function SiteFooter() {
  const [broken, set] = useState(false)
  return (
    <footer className="relative overflow-hidden bg-ld-petrol-dark text-white">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,#ef6467,#ffc049,#30c18c,#43a4ee)]"
      />
      <div className="mx-auto max-w-7xl px-6 pb-24 pt-12 lg:pb-14">
        <div className="relative isolate flex flex-wrap items-center justify-between gap-6 overflow-hidden rounded-[28px] border border-white/20 bg-black/15 p-7 sm:p-10">
          <img
            alt=""
            loading="lazy"
            src="/ld5/2136.webp"
            className="absolute inset-y-0 right-0 -z-10 h-full w-3/4 object-cover opacity-55 [mask-image:linear-gradient(to_right,transparent,black)]"
          />
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-widest text-amber-200">
              Leziz Diyet mutfağından
            </p>
            <h2 className="font-serif text-3xl font-semibold sm:text-4xl">Yarın ne yesem?</h2>
            <p className="mt-2 text-sm">Günlük düzenini seç, sana uygun menüleri birlikte bulalım.</p>
          </div>
          <Link
            className="flex items-center gap-3 rounded-full bg-ld-amber px-5 py-3 text-sm font-bold text-ld-ink"
            href="/paket-sihirbazi"
          >
            Paketimi bul <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-8 py-12 text-sm lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="col-span-2 space-y-4 lg:col-span-1">
            <Link href="/" className="inline-block">
              {broken ? (
                <b className="font-serif text-3xl">Leziz Diyet</b>
              ) : (
                <img
                  src="/logobeyaz.png"
                  onError={() => set(true)}
                  alt="Leziz Diyet"
                  className="h-20 w-48 object-contain"
                />
              )}
            </Link>
            {(
              [
                [Phone, '0530 156 52 87', 'tel:+905301565287'],
                [Mail, 'info@lezizdiyet.com', 'mailto:info@lezizdiyet.com'],
                [MapPin, 'Aydınevler Mah. Selçukbey Cad. No 28, Maltepe / İstanbul', '/iletisim'],
              ] as const
            ).map(([I, x, h]) => (
              <a key={x} className="flex max-w-72 gap-3 leading-6 hover:text-amber-200" href={h}>
                <I size={17} className="mt-1 shrink-0 text-amber-200" />
                {x}
              </a>
            ))}
          </div>
          {columns.map(([title, ...links]) => (
            <div key={title}>
              <h3 className="mb-5 font-serif text-xl font-semibold text-amber-200">{title}</h3>
              {links.map(([x, h]) => (
                <Link
                  key={x}
                  href={h}
                  className="group mb-3 flex items-center gap-1 text-white/85 transition hover:text-white"
                >
                  {x}
                  <ChevronRight
                    className="opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100"
                    size={14}
                  />
                </Link>
              ))}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-5 border-y border-white/15 py-5 text-sm font-semibold">
          <a
            className="flex items-center gap-2"
            href="https://www.instagram.com/lezizdiyet/"
            target="_blank"
            rel="noopener noreferrer"
          >
            @lezizdiyet <ArrowUpRight size={16} />
          </a>
          <a className="flex items-center gap-2" href="https://wa.me/905301565287">
            <MessageCircle size={17} />
            WhatsApp
          </a>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-white/80">
          <span className="mr-auto">
            © {new Date().getFullYear()} Leziz Diyet. Tüm hakları saklıdır.
          </span>
          <Link href="/kurumsal/gizlilik-politikasi">Gizlilik politikası</Link>
          <Link href="/kurumsal/mesafeli-satis-sozlesmesi">Mesafeli satış sözleşmesi</Link>
        </div>
        <div className="mt-6 flex justify-center sm:justify-end lg:pr-32">
          <a
            href="https://www.eladesign.org"
            target="_blank"
            rel="noopener noreferrer"
            className="ela-sign group relative inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#FDFBF7]/10 bg-[#FDFBF7]/[0.03] hover:bg-[#FDFBF7]/[0.07] hover:border-[#B3A394]/40 transition-all duration-500 overflow-visible cursor-pointer shadow-sm select-none"
          >
            <style>{`
            @keyframes elaBubbleUp {
              0% { transform: translateY(0) scale(0.5); opacity: 0; }
              20% { opacity: 0.85; }
              80% { opacity: 0.4; }
              100% { transform: translateY(-16px) scale(1.1); opacity: 0; }
            }
            .ela-bubble {
              position: absolute;
              border-radius: 50%;
              background: #f59e0b;
              pointer-events: none;
              opacity: 0;
            }
            .ela-sign:is(:hover,:focus-visible,:active) .ela-bubble-1 { animation: elaBubbleUp 1.2s infinite ease-out; }
            .ela-sign:is(:hover,:focus-visible,:active) .ela-bubble-2 { animation: elaBubbleUp 1.5s infinite ease-out 0.2s; }
            .ela-sign:is(:hover,:focus-visible,:active) .ela-bubble-3 { animation: elaBubbleUp 1s infinite ease-out 0.4s; }
            .ela-sign:is(:hover,:focus-visible,:active) .ela-bubble-4 { animation: elaBubbleUp 1.3s infinite ease-out 0.1s; }
            .ela-sign:focus-visible img,.ela-sign:active img { filter:none; opacity:1; transform:scale(1.05) }
            @media (prefers-reduced-motion:reduce) {
              .ela-sign .ela-bubble { animation:none!important }
              .ela-sign img { transition:none; transform:none; scale:1 }
            }
          `}</style>

            <div className="absolute top-1 left-3 w-10 h-3 overflow-visible pointer-events-none">
              <span className="ela-bubble ela-bubble-1 left-[2px] w-[3px] h-[3px]" />
              <span className="ela-bubble ela-bubble-2 left-[12px] w-[4px] h-[4px]" />
              <span className="ela-bubble ela-bubble-3 left-[7px] w-[2px] h-[2px]" />
              <span className="ela-bubble ela-bubble-4 left-[15px] w-[3.5px] h-[3.5px]" />
            </div>

            <div className="relative w-[22px] h-[22px] flex items-center justify-center shrink-0">
              <img
                src="/ela-logo-icon.webp"
                alt=""
                width={22}
                height={22}
                loading="lazy"
                className="w-full h-full object-contain grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500 group-hover:scale-105"
                onError={(e) => {
                  e.currentTarget.style.display = 'none'
                  e.currentTarget.nextElementSibling?.classList.remove('hidden')
                }}
              />
              <div className="hidden absolute inset-0 text-[#FDFBF7]/50 group-hover:text-amber-500 font-extrabold text-[15px] flex items-center justify-center italic">
                e.
              </div>
            </div>

            <div className="text-left flex flex-col justify-center gap-[1px]">
              <span className="text-[9px] font-medium text-[#FDFBF7]/75 tracking-wider transition-colors duration-500 group-hover:text-emerald-400/90 leading-none">
                WEB TASARIM &amp; TEKNOLOJİ
              </span>
              <span className="text-xs font-bold text-[#FDFBF7]/90 transition-colors duration-500 group-hover:text-[#FDFBF7] group-hover:drop-shadow-[0_0_8px_rgba(234,177,48,0.35)] leading-none flex items-center gap-0.5">
                Ela Teknoloji
              </span>
            </div>
          </a>
        </div>
      </div>
    </footer>
  )
}
