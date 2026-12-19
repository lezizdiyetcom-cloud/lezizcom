import 'server-only'
import { catalogDb, products } from './catalog'
import { highlights } from './editorial'
import type { Product } from './engine'
import type { HeroSlideItem } from '@/components/HomeHero'
import { articles } from './journal'
import { cache } from 'react'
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
const intro: HeroSlideItem = {
  id: 'intro',
  badge_text: 'Leziz Diyet mutfağından',
  title: 'Günün menüsü her sabah kapında.',
  subtitle: 'Öğünlerini şeflerimiz hazırlasın. Sen kalorini, paketini ve teslimat günlerini seç.',
  button_text: 'Paketleri keşfet',
  button_url: '/paketler',
}

const local = [
  [
    'alpro-icon',
    'Alpro',
    'Bitkisel içecekler',
    'Yulaf, soya ve badem bazlı içecekler kahvaltı kaselerine ve soğuk içeceklere farklı tatlar katar.',
  ],
  [
    'altinkilic',
    'Altınkılıç',
    'Süt ürünleri',
    'Kefir ve fermente süt ürünleri, ara öğünlerde sade ya da meyve eşliğinde değerlendirilebilir.',
  ],
  [
    'barilla',
    'Barilla',
    'Makarna',
    'Farklı kesimlerdeki makarnalar sebzeli salatalardan sıcak ana yemeklere kadar çeşitli tariflere eşlik eder.',
  ],
  [
    'dogadan',
    'Doğadan',
    'Bitki ve meyve çayları',
    'Demleme çaylar, öğün aralarında sıcak veya soğuk bir içecek alternatifi sunar.',
  ],
  [
    'gedikpilic',
    'Gedik Piliç',
    'Beyaz et',
    'Izgara tavuk, sebzeli sote ve salata gibi ana öğünlerde kullanılan piliç ürünleri.',
  ],
  [
    'kervan',
    'Kervan',
    'Kuruyemiş',
    'Badem, fındık ve ceviz gibi malzemeler kahvaltı kaselerine ve ara öğünlere doku kazandırır.',
  ],
  [
    'komili',
    'Komili',
    'Zeytinyağı',
    'Zeytinyağı, sebze yemeklerinde ve salata soslarında taze otlarla birlikte kullanılır.',
  ],
  [
    'marmarabirlik-icon',
    'Marmarabirlik',
    'Sofralık zeytin',
    'Siyah ve yeşil zeytin çeşitleri kahvaltı tabaklarına ve Akdeniz usulü salatalara eşlik eder.',
  ],
  [
    'metro',
    'Metro',
    'Gıda tedariki',
    'Geniş ürün yelpazesiyle günlük mutfağın farklı ürün gruplarına yönelik tedarik ihtiyaçlarını karşılar.',
  ],
  [
    'metrochef',
    'Metro Chef',
    'Profesyonel mutfak',
    'Toplu hazırlanan tariflerde kullanılan farklı malzemeleri profesyonel mutfaklara uygun boyutlarda sunar.',
  ],
  [
    'oncu-icon',
    'Öncü',
    'Salça ve soslar',
    'Domates ve biber salçaları tencere yemeklerinin, çorbaların ve sıcak sosların temel malzemelerindendir.',
  ],
  [
    'ovadan-icon',
    'Ovadan',
    'Bakliyat ve tahıllar',
    'Pilav, salata ve çorbalarda tahıllar ile bakliyatlar farklı kıvamlar elde etmeye yardımcı olur.',
  ],
  [
    'reis',
    'Reis',
    'Bakliyat',
    'Nohut, mercimek ve kuru fasulye gibi bakliyatlar mevsim sebzeleriyle bir araya gelir.',
  ],
  [
    'sinangil-icon',
    'Sinangil',
    'Un çeşitleri',
    'Farklı un çeşitleri fırında hazırlanan hamur işlerinde tarifin dokusunu belirler.',
  ],
  [
    'sutas',
    'Sütaş',
    'Süt ve süt ürünleri',
    'Peynir, süt ve yoğurt kahvaltılarda, ara öğünlerde ve yoğurtlu eşlikçilerde yer bulur.',
  ],
  [
    'uno',
    'UNO',
    'Fırın ürünleri',
    'Dilimli ekmek çeşitleri kahvaltı tabaklarına ve pratik sandviçlere eşlik eder.',
  ],
  [
    'verita',
    'Verita',
    'Taze meyve ve sebze',
    'Mevsime göre değişen meyve ve sebzeler salatalara, kahvaltı kaselerine ve ara öğünlere çeşitlilik katar.',
  ],
].map(([id, name, category, text]) => ({ id, name, category, text, logo: '/ld8/' + id + '.jpg' }))
export type Supplier = (typeof local)[number]
async function brands() {
  try {
    const { data, error } = await catalogDb()
      .from('suppliers')
      .select('id,name,logo_url')
      .eq('is_active', true)
      .order('sort_order')
    if (!error && data?.length)
      return data.map((row) => {
        const item = local.find((x) => x.name.toLocaleLowerCase('tr') === row.name.toLocaleLowerCase('tr'))
        return item
          ? { ...item, logo: row.logo_url || item.logo }
          : {
              id: String(row.id),
              name: String(row.name),
              category: 'Mutfak tedariki',
              text: 'Bu markanın hangi menülerde kullanıldığına ilişkin güncel bilgi için ekibimize ulaşabilirsin.',
              logo: row.logo_url || '',
            }
      })
  } catch {}
  return local
}

export const written = cache(async () => (await content('blog')) as typeof articles)
export async function content(kind: string, admin = false, list?: Product[]): Promise<any[]> {
  let defaults: any[] = []
  if (kind === 'faq') defaults = faq.map(([question, answer], i) => ({ id: 'q' + i, question, answer }))
  if (kind === 'blog') defaults = articles.map((a) => ({ ...a, id: a.slug }))
  if (kind === 'brands') defaults = await brands()
  if (kind === 'hero') {
    defaults = [intro, ...highlights(list ?? (await products()))]
    try {
      const r = await catalogDb()
        .from('sliders')
        .select('id,title,subtitle,badge_text,media_url,button_url,button_text,price_highlight')
        .eq('is_active', true)
        .order('sort_order')
      if (r.error && admin) throw Error('Slaytlar okunamadı.')
      defaults.push(...(r.data || []))
    } catch (e) {
      if (admin) throw e
    }
  }
  const merged = new Map<string, any>(
    defaults.map((a, i) => [
      String(a.id),
      { ...a, id: String(a.id), sort_order: i + 1, is_active: true, version: 0 },
    ]),
  )
  try {
    const { data, error } = await catalogDb()
      .from('ld11_editor')
      .select('id,patch,version')
      .eq('kind', kind)
      .limit(1000)
    if (error) throw Error('11-panel.sql kurulumunu kontrol et.')
    for (const row of data || []) {
      const id = String(row.id).slice(kind.length + 1)
      if (!merged.has(id) && !id.startsWith('new-')) continue
      merged.set(id, {
        ...merged.get(id),
        ...row.patch,
        ...(admin ? { _patch: row.patch } : {}),
        id,
        version: row.version,
      })
    }
  } catch (e) {
    if (admin) throw e
  }
  return Array.from(merged.values())
    .filter((x) => admin || x.is_active)
    .sort((a, b) => a.sort_order - b.sort_order)
}
