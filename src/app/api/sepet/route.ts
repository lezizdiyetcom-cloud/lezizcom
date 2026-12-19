import { loadCatalog } from '@/lib/ld/catalog'
import { quote, validInput } from '@/lib/ld/engine'
export async function POST(request: Request) {
  const bad = () => Response.json({ error: 'Geçersiz sepet' }, { status: 400 })
  if (
    !request.headers.get('content-type')?.includes('application/json') ||
    Number(request.headers.get('content-length')) > 65536
  )
    return bad()
  const raw = await request.text()
  if (raw.length > 65536) return bad()
  let items: unknown
  try {
    items = JSON.parse(raw)
  } catch {
    return bad()
  }
  if (!Array.isArray(items) || !items.length || items.length > 50 || !items.every(validInput))
    return bad()
  try {
    const c = await loadCatalog(
      [...new Set(items.map((i) => i.slug))],
      [...new Set(items.map((i) => i.region))],
    )
    return Response.json(
      items.map((s) => {
        try {
          return { price: quote(c, s) }
        } catch (e) {
          return { error: e instanceof Error ? e.message : 'Paket doğrulanamadı.' }
        }
      }),
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch {
    return Response.json({ error: 'Katalog okunamadı.' }, { status: 503 })
  }
}
