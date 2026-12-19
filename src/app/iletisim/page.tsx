import ContactForm from '@/components/ld/Contact'
import { MapPanel } from '@/components/ld/Tools'
import { Mail, MapPin, Phone, ArrowUpRight, MessageCircle } from 'lucide-react'
import Frame from '@/components/ld/Frame'
import { card, btn } from '@/components/ld/styles'
export const metadata = { title: 'İletişim' }
const address = 'Aydınevler Mah. Selçukbey Cad. No 28, Maltepe / İstanbul'
export default function Contact() {
  return (
    <Frame tag="İletişim" title="Bugün sana nasıl yardımcı olalım?">
      <div className="grid gap-6 lg:grid-cols-[1.12fr_1fr]">
        <section className={card}>
          <p className="mb-5 max-w-lg leading-7 text-ld-muted">
            Paket seçimi, teslimat bölgen veya mevcut siparişin için ekibimize ulaş. Siparişinle ilgili
            yazıyorsan sipariş numaranı ekleyebilirsin.
          </p>
          {(
            [
              [Phone, 'Telefon', '0530 156 52 87', 'tel:+905301565287'],
              [Mail, 'E-posta', 'info@lezizdiyet.com', 'mailto:info@lezizdiyet.com'],
              [
                MapPin,
                'Yol tarifi',
                address,
                'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(address),
              ],
            ] as const
          ).map(([I, k, v, h]) => (
            <a
              className="group flex items-center gap-3 border-t border-ld-border py-5 hover:text-ld-petrol-light"
              key={k}
              href={h}
            >
              <span className="rounded-full bg-ld-sky-soft p-3">
                <I size={19} />
              </span>
              <span className="min-w-0 text-sm font-semibold [overflow-wrap:anywhere] sm:text-base">
                <small className="mb-1 block font-medium text-ld-muted">{k}</small>
                {v}
              </span>
              <ArrowUpRight size={18} className="ml-auto shrink-0" />
            </a>
          ))}
          <a className={btn + ' mt-3 w-full'} href="https://wa.me/905301565287">
            <MessageCircle size={18} />
            WhatsApp’tan yaz
          </a>
        </section>
        <div className="relative isolate flex min-h-80 items-end overflow-hidden rounded-3xl bg-ld-petrol-dark p-7 text-white sm:p-10">
          <img src="/ld5/2142.webp" alt="" className="absolute inset-0 -z-20 size-full object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ld-petrol-dark via-ld-petrol-dark/40 to-transparent" />
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-ld-amber">
              İstanbul · Her iki yaka
            </p>
            <h2 className="my-3 font-serif text-3xl">Sabah teslimatı</h2>
            <p className="text-sm leading-6">
              Paket sayfasında ilçeni ve mahalleni seçerek teslimat saatini ve varsa bölge ücretini
              görebilirsin.
            </p>
            <a className="mt-5 inline-block border-b pb-1 font-bold" href="/paketler">
              Paketleri keşfet ↗
            </a>
          </div>
        </div>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ContactForm />
        <MapPanel address={address} />
      </div>
      <section className="mt-12 scroll-mt-36" id="sorular">
        <h2 className="mb-5 font-serif text-3xl">Sık sorulan sorular</h2>
        {[
          [
            'Pazar günü teslimat var mı?',
            'Her gün planında pazar öğünlerini cumartesi günkü teslimatla birlikte gönderiyoruz.',
          ],
          [
            'Kayıtlı adresimi nasıl değiştiririm?',
            'Hesabım sayfasından yeni siparişlerin için adresini güncelleyebilirsin. Devam eden bir siparişin varsa ekibimize ulaş.',
          ],
          [
            'Hangi paketi seçmeliyim?',
            'Paket sihirbazında öğün düzenine ve beslenme tercihlerine göre seçenekleri karşılaştırabilirsin. Özel bir sağlık durumun varsa önce diyetisyeninle görüş.',
          ],
        ].map(([q, a]) => (
          <details key={q} className="border-t border-ld-petrol/20 py-5">
            <summary className="cursor-pointer font-bold">{q}</summary>
            <p className="mt-3 max-w-2xl leading-7">{a}</p>
          </details>
        ))}
      </section>
    </Frame>
  )
}
