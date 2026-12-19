import { Droplets, Carrot, Scale, ChefHat, Truck, CalendarCheck2 } from 'lucide-react'
const quality = [
  [Carrot, 'Mevsiminde sebzeler', 'Günlük gelen sebzelerle tabaklarımızın rengi mevsime göre değişir.'],
  [
    Droplets,
    'Sızma zeytinyağı',
    'Sebzenin kendi tadını öne çıkarmak için soğuk sıkım zeytinyağı kullanıyoruz.',
  ],
  [
    Scale,
    'Özenle ayrılan porsiyonlar',
    'Diyetisyenlerimizin planladığı öğünleri seçtiğin pakete göre porsiyonluyoruz.',
  ],
] as const
const steps = [
  [CalendarCheck2, 'Paketini seç', 'Örnek menüye göz at. Süreni ve teslimat günlerini belirle.'],
  [ChefHat, 'Biz hazırlayalım', 'Şeflerimiz günlük menünü hazırlayıp öğünlerini ayrı ayrı paketlesin.'],
  [
    Truck,
    'Sabah teslim al',
    'Soğuk zincirle gelen öğünlerini mahallene özel saat aralığında teslim al.',
  ],
] as const
export default function CleanEatingBand() {
  return (
    <>
      <section className="bg-ld-cream text-ld-petrol-dark">
        <div className="mx-auto grid max-w-7xl items-stretch gap-9 px-5 py-16 lg:grid-cols-2 lg:gap-16 lg:py-24">
          <div className="relative min-h-80 overflow-hidden rounded-[32px]">
            <img
              src="/ld5/2231.webp"
              className="absolute inset-0 size-full object-cover"
              alt="Leziz Diyet vejetaryen menüsünden bir tabak"
            />
            <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent p-8 pt-24 text-white">
              <span className="border-l-2 border-ld-amber pl-4 text-sm font-bold">
                Leziz Diyet · İstanbul mutfağı
              </span>
            </div>
          </div>
          <div className="py-4">
            <p className="text-xs font-bold uppercase tracking-widest text-ld-petrol">
              Mutfak standartlarımız
            </p>
            <h2 className="my-5 font-serif text-4xl font-semibold sm:text-5xl">
              Tabağına ne koyuyoruz?
            </h2>
            {quality.map(([Icon, title, desc]) => (
              <div key={title} className="flex gap-5 border-b border-black/10 py-5">
                <div className="grid size-13 shrink-0 place-items-center rounded-2xl bg-white text-ld-petrol">
                  <Icon strokeWidth={1.6} />
                </div>
                <div>
                  <h3 className="text-lg font-bold">{title}</h3>
                  <p className="mt-1 text-sm leading-6 text-ld-muted">{desc}</p>
                </div>
              </div>
            ))}
            <p className="mt-6 text-sm leading-6 text-ld-muted">
              Mutfağımızda katkı maddesi, koruyucu, renklendirici, trans yağ, rafine şeker ve glikoz
              şurubu kullanmıyoruz.
            </p>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-16 text-ld-petrol-dark">
        <h2 className="mb-9 font-serif text-4xl font-semibold">Üç adımda sofranda</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {steps.map(([I, t, d], i) => (
            <div
              key={t}
              className="group rounded-3xl bg-ld-sky-soft p-7 transition hover:-translate-y-1"
            >
              <div className="mb-5 flex items-center justify-between">
                <I size={32} strokeWidth={1.5} />
                <span className="font-serif text-5xl text-ld-petrol/35">0{i + 1}</span>
              </div>
              <h3 className="font-serif text-2xl font-semibold">{t}</h3>
              <p className="mt-2 text-sm leading-6">{d}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
