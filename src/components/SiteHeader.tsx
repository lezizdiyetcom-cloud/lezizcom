'use client'

import './ld/presentation.css'
import { useRef, useState } from 'react'
import { useBag } from '@/lib/ld/bag'
import Link from 'next/link'
import { Progress, Dock } from './ld/Tools'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import NavPackages from './ld/NavPackages'
import { Calculator, Wand2, Menu, X, Phone, ShoppingBag, User } from 'lucide-react'

const links = [
  ['Anasayfa', '/'],
  ['Paketler', '/paketler'],
  ['Fiyatlarımız', '/fiyatlarimiz'],
  ['Hakkımızda', '/hakkimizda'],
  ['Blog', '/blog'],
  ['İletişim', '/iletisim'],
  ['Kalori Hesapla', '/kalori-hesaplama'],
  ['Paket Sihirbazı', '/paket-sihirbazi'],
]

export default function SiteHeader() {
  const count = useBag().reduce((n, r) => n + r.selection.quantity, 0)
  const path = usePathname()
  const [open, setOpen] = useState(false)
  const [failed, setFailed] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const close = () => setOpen(false)

  const items = links.map(([label, href]) =>
    href === '/paketler' ? (
      <NavPackages key={href} close={close} />
    ) : href === '/kalori-hesaplama' || href === '/paket-sihirbazi' ? (
      <Link
        key={href}
        href={href}
        onClick={close}
        className={
          'my-1 inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-xs font-bold transition hover:-translate-y-0.5 ' +
          (href === '/kalori-hesaplama' ? 'border border-white/50' : 'bg-ld-amber text-ld-ink')
        }
      >
        {href === '/kalori-hesaplama' ? <Calculator size={15} /> : <Wand2 size={15} />}
        {label}
      </Link>
    ) : (
      <Link
        key={href}
        href={href === '/' && path === '/ates' ? '/ates' : href}
        onClick={close}
        aria-current={
          path === href ||
          (path === '/ates' && href === '/') ||
          (href === '/paketler' && path?.startsWith('/paketler/'))
            ? 'page'
            : undefined
        }
        className="py-3 text-xs xl:text-sm font-semibold transition hover:text-ld-amber aria-[current=page]:underline underline-offset-8 decoration-ld-amber"
      >
        {label}
      </Link>
    ),
  )

  return (
    <>
      <header
        className="sticky top-0 z-50 bg-ld-petrol text-white shadow-sm"
        onKeyDown={(e) => {
          if (open && e.key === 'Escape') {
            close()
            toggle.current?.focus()
          }
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) close()
        }}
      >
        <div className="bg-ld-petrol-dark">
          <div className="mx-auto flex max-w-7xl items-center justify-center px-4 py-2 text-[11px] sm:justify-between sm:px-6 sm:text-xs">
            <span>İstanbul içi soğuk zincir teslimat · Saatler mahalleye göre değişir</span>
            <a href="tel:05301565287" className="hidden items-center gap-2 sm:flex">
              <Phone size={14} /> 0530 156 52 87
            </a>
          </div>
        </div>
        <div className="mx-auto grid h-17 max-w-7xl grid-cols-[1fr_auto_auto] items-center px-3 sm:px-6 min-[1160px]:h-22 min-[1160px]:grid-cols-[auto_1fr_auto]">
          <button
            ref={toggle}
            type="button"
            aria-expanded={open}
            aria-controls="ld-menu"
            aria-label={open ? 'Menüyü kapat' : 'Menüyü aç'}
            onClick={() => setOpen(!open)}
            className="order-last ml-1 grid size-10 place-items-center rounded-full border border-white/30 min-[1160px]:hidden"
          >
            {open ? <X /> : <Menu />}
          </button>
          <Link
            href={path === '/ates' ? '/ates' : '/'}
            onClick={close}
            className="relative grid h-16 w-[min(38vw,148px)] place-items-center sm:w-40 min-[1160px]:h-21 xl:w-48"
          >
            {failed ? (
              <span className="font-serif text-lg">Leziz Diyet</span>
            ) : (
              <Image
                src="/logobeyaz.png"
                alt="Leziz Diyet"
                fill
                sizes="192px"
                unoptimized
                className="object-contain"
                onError={() => setFailed(true)}
              />
            )}
          </Link>
          <nav
            aria-label="Ana menü"
            className="hidden items-center justify-center gap-2 min-[1160px]:flex xl:gap-4"
          >
            {items}
          </nav>
          <div className="flex items-center justify-self-end text-sm font-semibold sm:gap-4">
            <Link
              href="/hesabim"
              aria-label="Hesabım"
              onClick={close}
              className="flex min-h-11 min-w-11 items-center justify-center gap-2 hover:text-ld-amber"
            >
              <User size={20} />
              <span className="hidden xl:inline">Hesabım</span>
            </Link>
            <span className="hidden h-5 w-px bg-white/25 sm:block" />
            <Link
              href="/sepet"
              aria-label={`Sepet, ${count} paket`}
              onClick={close}
              className="flex min-h-11 min-w-11 items-center justify-center gap-2 hover:text-ld-amber"
            >
              <span className="relative">
                <ShoppingBag size={20} />
                {count > 0 && (
                  <span className="absolute -top-2.5 -right-2.5 min-w-4 rounded-full bg-ld-amber px-1 text-center text-[10px] leading-4 font-bold text-ld-petrol-dark">
                    {count}
                  </span>
                )}
              </span>
              <span className="hidden xl:inline">Sepet</span>
            </Link>
          </div>
        </div>
        <Progress />
        <nav
          id="ld-menu"
          hidden={!open}
          aria-label="Mobil menü"
          className="absolute inset-x-3 top-full mt-2 max-h-[calc(100dvh-130px)] overflow-auto rounded-3xl border border-black/5 bg-white p-5 text-ld-ink shadow-2xl min-[1160px]:hidden"
        >
          <div className="ld-mob flex flex-col divide-y divide-slate-100">{items.slice(0, -2)}</div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-center text-xs font-bold">
            <Link
              href="/kalori-hesaplama"
              onClick={close}
              className="flex items-center justify-center gap-2 rounded-xl bg-ld-sky-soft px-2 py-3"
            >
              <Calculator size={16} />
              Kalori Hesapla
            </Link>
            <Link
              href="/paket-sihirbazi"
              onClick={close}
              className="flex items-center justify-center gap-2 rounded-xl bg-ld-amber px-2 py-3"
            >
              <Wand2 size={16} />
              Paket Sihirbazı
            </Link>
            <Link
              href="/hesabim"
              onClick={close}
              className="col-span-2 rounded-xl bg-ld-petrol p-3 text-white"
            >
              Hesabım · Giriş / Üyelik
            </Link>
          </div>
        </nav>
      </header>
      <Dock />
    </>
  )
}
