import { articles } from '@/lib/ld/journal'
import Frame from '@/components/ld/Frame'
import { notFound } from 'next/navigation'
type Props = { params: Promise<{ slug: string }> }
export function generateStaticParams() {
  return articles.map(({ slug }) => ({ slug }))
}
async function get({ params }: Props) {
  const { slug } = await params
  return articles.find((a) => a.slug === slug) || notFound()
}
export async function generateMetadata(p: Props) {
  const a = await get(p)
  return { title: a.title, description: a.lead }
}
export default async function Story(p: Props) {
  const a = await get(p),
    next = articles[(articles.indexOf(a) + 1) % articles.length]
  return (
    <Frame
      tag={
        a.category +
        ' · ' +
        a.minutes +
        ' dk okuma · ' +
        new Date(a.date).toLocaleDateString('tr-TR', { timeZone: 'UTC', dateStyle: 'long' })
      }
      title={a.title}
    >
      <article className="mx-auto max-w-3xl">
        <a className="text-sm font-bold underline" href="/blog">
          ← Sofra günlüğü
        </a>
        <img
          src={a.image}
          className="my-8 aspect-[16/9] w-full rounded-3xl object-cover"
          alt={a.title}
        />
        <p className="font-serif text-2xl leading-relaxed">{a.lead}</p>
        {a.body.map((s, i) =>
          i % 2 ? (
            <p key={i} className="text-lg leading-8 text-ld-ink">
              {s}
            </p>
          ) : (
            <h2 key={i} className="mb-3 mt-9 font-serif text-2xl font-bold">
              {s}
            </h2>
          ),
        )}
        <a className="mt-12 block rounded-3xl bg-ld-petrol p-7 text-white" href={'/blog/' + next.slug}>
          Sıradaki yazı ↗<b className="mt-2 block font-serif text-2xl">{next.title}</b>
        </a>
      </article>
    </Frame>
  )
}
