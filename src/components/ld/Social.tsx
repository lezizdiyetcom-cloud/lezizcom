import SocialTiles from './SocialTiles'
import { Plus, ArrowUpRight } from 'lucide-react'

type Post = {
  permalink: string
  media_url: string
  thumbnail_url?: string
  media_type: string
  caption?: string
}
async function feed() {
  const token = process.env.LD_INSTAGRAM_TOKEN
  if (!token) return []
  try {
    const r = await fetch(
      'https://graph.instagram.com/me/media?fields=permalink,media_url,thumbnail_url,media_type,caption&limit=6',
      {
        headers: { Authorization: 'Bearer ' + token },
        next: { revalidate: 1800 },
        signal: AbortSignal.timeout(2500),
      },
    )
    if (!r.ok) return []
    const posts: Post[] = (await r.json()).data
    return posts
      .filter((x) => /^https:\/\/(www\.)?instagram\.com\//.test(x.permalink))
      .map((x) => ({
        href: x.permalink,
        img: x.media_type === 'VIDEO' ? x.thumbnail_url : x.media_url,
        alt: x.caption?.slice(0, 90) || 'Instagram gönderisi',
      }))
      .filter((x) => x.img?.startsWith('https://'))
  } catch {
    return []
  }
}
export async function Social() {
  const posts = await feed()
  return <SocialTiles feed={posts} />
}
const faq = [
  [
    'Hangi paketle başlamalıyım?',
    'Paket sihirbazında öğün düzenini, beslenme tercihini ve bütçeni seç. Uygun seçeneklerin örnek menülerini ve günlük fiyatlarını karşılaştır.',
  ],
  [
    'İlk teslimatım ne zaman gelir?',
    'İstanbul saatiyle 12.00’den önce en erken ertesi gün, 12.00 ve sonrasında iki gün sonra başlayabilirsin. Kapalı günler ve pakete özel başlangıç kuralları takvime yansır.',
  ],
  [
    'Pazar günü başlayabilir miyim?',
    'Her gün planında önceki cumartesi teslimata uygunsa pazar gününü seçebilirsin. İlk menü cumartesi gelir, paket süren pazar başlar.',
  ],
  [
    'Hafta sonlarını atlayabilir miyim?',
    'Hafta içi planında yalnız pazartesi ile cuma arasında teslimat yapılır. Pazar hariç planında cumartesi de menü alırsın.',
  ],
  [
    'Mahalleme teslimat var mı?',
    'Paket detayında yaka, ilçe ve mahalle seçerek uygun saat aralığını ve varsa ek teslimat ücretini görebilirsin.',
  ],
  [
    'Alerjenleri nasıl öğrenirim?',
    'Örnek menü günlük içeriğin tamamını göstermeyebilir. Sipariş vermeden önce paketin adını belirterek ekibimizden içerik ve çapraz temas bilgisi iste.',
  ],
]
export function Faq() {
  return (
    <section id="sss" className="scroll-mt-36 bg-ld-sky-soft text-ld-petrol-dark">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest">Sık sorulan sorular</p>
          <h2 className="my-5 max-w-sm font-serif text-4xl font-semibold sm:text-5xl">
            Aklında bir soru mu var?
          </h2>
          <a
            href="/iletisim"
            className="inline-flex items-center gap-2 font-bold underline underline-offset-4"
          >
            Bize yaz <ArrowUpRight size={16} />
          </a>
        </div>
        <div className="space-y-3">
          {faq.map(([q, a], i) => (
            <details key={i} name="ld-faq" className="group rounded-2xl bg-white p-5 open:shadow-md">
              <summary className="flex cursor-pointer list-none items-center gap-4 font-bold">
                <span className="text-xs text-ld-muted">0{i + 1}</span>
                {q}
                <Plus className="ml-auto shrink-0 transition group-open:rotate-45" size={18} />
              </summary>
              <p className="mt-4 pl-7 text-sm leading-7 text-ld-muted">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
