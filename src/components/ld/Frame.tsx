import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'
export default function Frame({
  tag,
  title,
  children,
}: {
  tag: string
  title: string
  children: React.ReactNode
}) {
  return (
    <>
      <SiteHeader />
      <main className="min-h-[70vh] bg-ld-cream px-4 pb-20 pt-10 text-ld-petrol-dark sm:px-6 lg:pt-16">
        <div className="mx-auto max-w-6xl">
          <p className="mb-3 flex items-center gap-3 text-xs font-bold uppercase tracking-widest before:h-px before:w-9 before:bg-ld-coral">
            {tag}
          </p>
          <h1 className="mb-8 max-w-4xl font-serif text-4xl font-semibold leading-tight text-balance sm:text-5xl">
            {title}
          </h1>
          {children}
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
