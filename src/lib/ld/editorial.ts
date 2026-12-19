import { starting, tl, type Product } from './engine'
export const stories: Record<number, [string, string]> = {
  2136: [
    'Beş öğün, tek bir plan',
    'Kahvaltıdan akşam yemeğine üç ana öğün ve aralara yerleştirilen iki ara öğünle gününü planla. Haftalık menüde balık iki, tavuk üç, kırmızı et iki kez yer alır. Porsiyon seçimini günlük düzenine göre yapabilir, ihtiyaç duyarsan diyetisyenimizden destek alabilirsin.',
  ],
  1723: [
    'Protein ağırlıklı bir gün',
    'Üç ana öğünde protein kaynaklarını gün içine dağıtıyor, aralara iki küçük öğün ekliyoruz. Antrenman günlerinde de yoğun bir iş gününde de öğünlerini ayrı ayrı yanında taşıyabilirsin. Beslenme tercihini seçtiğinde varsa ek ücretini siparişten önce görürsün.',
  ],
  2139: [
    'Karbonhidratı sınırlı bir menü',
    'Üç ana ve iki ara öğünde yağ ağırlıklı, ölçülü protein içeren bir düzen sunuyoruz. Ketojenik bir plan uyguluyorsan içerik ve porsiyonların kendi programınla uyuştuğunu diyetisyeninle kontrol et.',
  ],
  2142: [
    'İki ana öğün, bir ara',
    'İlk öğününü geç yapıyorsan bu programı inceleyebilirsin. İki ana öğün arasına bir ara öğün yerleştirdik. 16/8 düzenindeki sekiz saatlik yemek aralığını kendi günlük programına göre planlayabilirsin.',
  ],
  2229: [
    'Günün farklı saatlerine beş öğün',
    'Gebelik ve emzirme döneminde öğün hazırlığına daha az zaman ayırmak isteyenler için üç ana ve iki ara öğünü ayrı ayrı hazırlıyoruz. Dönemine uygun porsiyonları ve özel beslenme ihtiyaçlarını siparişten önce doktorun ve diyetisyeninle değerlendir.',
  ],
  2230: [
    'Glutensiz, sabahtan akşama',
    'Kahvaltıdan akşama kadar üç ana öğün ve iki ara öğünü glutensiz malzemelerle planlıyoruz. Menü mevsime göre değişir. Çölyak veya alerji nedeniyle seçim yapıyorsan ortak mutfakta çapraz temas koşullarını siparişten önce ekibimizle görüş.',
  ],
  2231: [
    'Sebzeler sofranın merkezinde',
    'Et, tavuk ve balık tüketmeyenler için günün üç ana öğünüyle iki ara öğününü birlikte planlıyoruz. Vejetaryen menüde yumurta ve süt ürünleri bulunabilir. Güncel içerikleri merak ediyorsan ekibimize sorabilirsin.',
  ],
  2232: [
    'Glutensiz bir 16/8 planı',
    'İki ana ve bir ara öğün, gün içinde sekiz saatlik beslenme aralığına göre hazırlanır. Standart aralıklı oruç paketinden farklı olarak üç öğünde de glutensiz içerikler seçilir. Çapraz temas konusunda bilgi almak için bize ulaşabilirsin.',
  ],
  2233: [
    'Glutensiz ve laktozsuz seçim',
    'Üç ana ve iki ara öğünün tamamında glutensiz ve laktozsuz seçenekler kullanıyoruz. Laktozsuz süt ürünleri süt proteini içerebilir. Süt ürünlerini tamamen çıkarmak istiyorsan glutensiz ve süt ürünsüz paketi incele.',
  ],
  2234: [
    'Üç gün boyunca tabak ve içecek',
    'Katı öğünlerin yanında Cleanse ve Fit serisinden içecekler de yer alır. Üç ana ve iki ara öğünlük bu kısa programda hangi ürünün hangi öğüne ait olduğunu paketinden takip edebilirsin.',
  ],
  2235: [
    'Her ana öğüne ayrı bir çorba',
    'Ardışık üç günlük programda her gün üç farklı çorba hazırlanır. İki ara öğünde ise menüye göre içecekler yer alır. Çorbaların içeriklerini ve alerjenleri öğrenmek için güncel menüyü sorabilirsin.',
  ],
  2236: [
    'Meyve ve sebzeler şişede',
    'Meyve ve sebze sularını farklı karışımlar halinde bir araya getiriyoruz. Bu seçenekte katı yemek bulunmaz. İçeceklerle birlikte yemek de istersen katı sıvı paketlerini inceleyebilirsin.',
  ],
  2237: [
    'Tavuk ve kırmızı et bir arada',
    'Kahvaltının ardından bir tavuk ve bir kırmızı et öğünüyle günün ana öğünlerini tamamla. Bir ara öğün de pakete dahil. İki farklı et seçeneğini aynı gün içinde tercih edenler için hazırladık.',
  ],
  2238: [
    'Tavuk ve balıkla çeşitlilik',
    'Kahvaltı, bir tavuk öğünü, bir balık öğünü ve bir ara öğün içerir. Sporcu menüsünde kırmızı et yerine balık tercih ediyorsan bu seçeneği değerlendirebilirsin.',
  ],
  2239: [
    'İki öğünde de tavuk',
    'Kahvaltı ve ara öğüne iki ayrı tavuk öğünü eşlik eder. Gün içinde iki ana öğününü de beyaz etle planlamak istediğinde öğle ve akşam için ayrıca hazırlık yapman gerekmez.',
  ],
  2240: [
    'Dört ana öğünlü sporcu menüsü',
    'Kahvaltıya iki tavuk ve bir kırmızı et öğünü eşlik eder. Ayrıca bir ara öğün bulunur. Diğer sporcu paketlerinden bir ana öğün daha fazla içerdiği için öğünlerini güne yaymayı tercih edebilirsin.',
  ],
  2241: [
    'Pazartesiden başlayarak üç hafta',
    '21 günlük akışta diyet öğünleri ve içecekli menüler farklı günlerde bir araya gelir. Sabah karışımında kereviz suyu yer alır. Programın bütünlüğü için takvimde pazartesi başlangıcını seç.',
  ],
  2242: [
    'Üç haftalık glutensiz program',
    'Pazartesi başlayan 21 günlük programın ana ve ara öğünleri glutensiz malzemelerle hazırlanır. Kereviz suyu ve detoks içecekleri de plana eşlik eder. Çölyak veya alerji durumunda mutfak koşullarını önceden görüş.',
  ],
  2245: [
    'Beş günlük yemek ve içecek planı',
    'Beş gün boyunca üç ana öğünü ve iki ara öğünü birlikte planlıyoruz. Katı öğünlere Cleanse ve Fit içecekleri eşlik eder. Böylece gün içinde hem yemeklerini hem içeceklerini tek bir paketten takip edebilirsin.',
  ],
  2246: [
    'Haftanın tamamı için',
    'Yedi günlük programda günlük üç ana ve iki ara öğünde katı yiyecekleri meyve ve sebze karışımlarıyla birlikte sunuyoruz. Hafta sonunu da kapsayan bir plan istersen teslimat takviminde cumartesi çift teslimatı seçebilirsin.',
  ],
  2247: [
    'Süt ürünü ve gluten içermeyen tarifler',
    'Kahvaltı, öğle ve akşam yemekleriyle iki ara öğünü süt ürünleri ve gluten kullanmadan planlıyoruz. Süt proteini alerjisi veya çölyak durumunda ortak mutfaktaki çapraz temas ihtimalini siparişten önce mutlaka sor.',
  ],
  2518: [
    'Black serisi, altı şişe',
    'Bir günlük Black serisinde altı ayrı şişe bulunur. Kapakların üzerindeki numaralar hangi karışımın sırada olduğunu gösterir. İçecekleri teslim aldığında soğukta sakla ve etiketlerindeki tüketim bilgilerini izle.',
  ],
  2536: [
    'White serisi, tek günlük set',
    'White serisinin bir günlük seti altı numaralı şişeden oluşur. Karışımları kapak sırasına göre ayırt edebilirsin. Güncel meyve ve sebze içeriklerini öğrenmek veya iki seri arasındaki farkı sormak için bize ulaş.',
  ],
  2887: [
    'Öğle arasını kendine ayır',
    'İş gününe göre tek ana öğün veya ara öğünlü bir menü seç. Etli ve vejetaryen alternatifleri karşılaştırabilir, seçtiğin menünün gün sayısına göre değişen toplamını anında görebilirsin. İş adresinin teslimat saatine de göz at.',
  ],
  3107: [
    'Beş günü önceden planla',
    'Reset, beş gün için hazırlanan kısa süreli bir menü seçeneği. Öğün ve içecek içerikleri döneme göre değişebilir. Başlamadan önce güncel programı ve sana uygunluğunu ekibimizle değerlendir.',
  ],
}
export function highlights(list: Product[]) {
  return [2136, 2230, 2887, 2142, 2231, 2238, 1723, 2247].flatMap((id) => {
    const p = list.find((x) => Number(x.woo_id) === id)
    return p
      ? [
          {
            id: 'ld' + id,
            title: stories[id][0],
            badge_text: p.title,
            subtitle: p.short_description,
            price_highlight: 'Günlük başlangıç · ' + tl(starting(p)),
            button_text: 'Paketi incele',
            button_url: '/paketler/' + p.slug,
            media_url: p.cover_image,
          },
        ]
      : []
  })
}
