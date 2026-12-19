import { products } from '@/lib/ld/catalog'
export async function GET() {
  try {
    return Response.json(
      (await products())
        .slice(0, 6)
        .map(({ title, slug, cover_image }) => ({ title, slug, cover_image })),
      { headers: { 'Cache-Control': 'public, max-age=60' } },
    )
  } catch {
    return Response.json([], { status: 503 })
  }
}
