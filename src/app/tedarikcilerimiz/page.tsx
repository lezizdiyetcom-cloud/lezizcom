import Frame from '@/components/ld/Frame'
import Suppliers from '@/components/ld/Suppliers'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Tedarikçilerimiz | Leziz Diyet' }
export default function Page() {
  return (
    <Frame tag="Leziz Diyet mutfağı" title="Tedarikçilerimiz">
      <div className="mb-8 grid overflow-hidden rounded-3xl bg-ld-petrol-dark text-white md:grid-cols-[1.5fr_1fr]">
        <div className="p-7 sm:p-10">
          <h2 className="font-serif text-3xl">Malzemeden menüye</h2>
          <p className="mt-4 leading-7">
            Kahvaltıdaki zeytinden salatanın üzerindeki zeytinyağına, mutfağımızdaki markaları ve ürün
            gruplarını keşfet. Menüdeki malzemeler mevsime ve günlük tedariğe göre değişebilir.
          </p>
          <a href="/iletisim" className="mt-6 inline-block font-bold text-amber-200 underline">
            İçerik ve alerjen bilgisi iste ↗
          </a>
        </div>
        <img className="h-60 w-full object-cover md:h-full" src="/ld5/2231.webp" alt="Sebzeli menü" />
      </div>
      <Suppliers detail />
    </Frame>
  )
}
