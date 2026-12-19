import Frame from '@/components/ld/Frame'
import { btn } from '@/components/ld/styles'
export const metadata = { title: 'Hakkımızda' }
export default function About() {
  return (
    <Frame tag="Leziz Diyet hakkında" title="Sabah kapını çalmadan önce">
      <div className="grid overflow-hidden rounded-3xl bg-ld-petrol-dark text-white lg:grid-cols-2">
        <img
          src="/ld5/2136.webp"
          alt="Sebzeler ve tahıllarla hazırlanmış örnek bir öğün"
          className="h-full w-full object-cover"
        />
        <div className="space-y-5 p-7 leading-7 sm:p-12">
          <h2 className="font-serif text-3xl leading-tight text-ld-amber">
            Bir günün menüsü mutfakta başlar.
          </h2>
          <p>
            İstanbul’da sabah işe yetişirken öğle yemeğini düşünmek, akşam eve döndüğünde yeniden mutfağa
            girmek her gün kolay olmuyor. Leziz Diyet’i, bu hazırlığı senin adına üstlenmek için kurduk.
          </p>
          <p>
            Diyetisyenlerimiz öğünlerin dağılımını planlıyor. Şeflerimiz mevsimin malzemelerini
            kullanarak yemekleri hazırlıyor. Seçtiğin programa göre porsiyonladığımız öğünleri ayrı ayrı
            paketliyor, soğuk zincirle adresine getiriyoruz.
          </p>
        </div>
      </div>
      <div className="my-12 grid gap-8 md:grid-cols-3">
        {[
          [
            'Misyonumuz',
            'Öğün planlamasını ve alışveriş yükünü hafifletmek. İster ofiste tek öğün ister evde bütün gün için, lezzetli yemeklere düzenli erişmeni sağlamak.',
          ],
          [
            'Vizyonumuz',
            'İstanbul’un iki yakasında, menüsü mevsimle değişen ve her teslimatına güvenebileceğin bir mutfak olmak.',
          ],
          [
            'Değerlerimiz',
            'İçerikleri açıkça paylaşır, porsiyonları özenle hazırlarız. Seçtiğin gün sayısını, ek ürünleri ve teslimat ücretini siparişten önce ayrı ayrı gösteririz.',
          ],
        ].map(([k, v], i) => (
          <section key={k} className="border-t border-ld-petrol/25 pt-5">
            <span className="text-xs font-bold text-ld-petrol">0{i + 1}</span>
            <h2 className="my-3 font-serif text-2xl font-semibold">{k}</h2>
            <p className="leading-7 text-ld-muted">{v}</p>
          </section>
        ))}
      </div>
      <a className={btn} href="/paket-sihirbazi">
        Paketimi bul →
      </a>
    </Frame>
  )
}
