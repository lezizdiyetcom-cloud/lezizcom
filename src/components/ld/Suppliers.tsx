import { catalogDb } from '@/lib/ld/catalog'
import SupplierStrip from './SupplierStrip'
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
        const item = local.find(
          (x) => x.name.toLocaleLowerCase('tr') === row.name.toLocaleLowerCase('tr'),
        )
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
export default async function Suppliers({ detail = false }: { detail?: boolean }) {
  const items = await brands()
  return <SupplierStrip items={items} detail={detail} />
}
