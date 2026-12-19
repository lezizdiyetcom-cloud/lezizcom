import { current } from '@/lib/ld/session'
import { catalogDb, loadCatalog } from '@/lib/ld/catalog'
import { measurements } from '@/lib/ld/person'
export async function POST(req: Request) {
  const bad = () => Response.json({ ok: false }, { status: 400 })
  if (!req.headers.get('x-ld') || Number(req.headers.get('content-length')) > 16000) return bad()
  try {
    const user = await current()
    if (!user) return bad()
    const f = await req.formData(),
      v = (k: string) => String(f.get(k) || '').trim()
    const { regions, city } = await loadCatalog([], [Number(v('region'))])
    const r = regions.find((x) => x.id === Number(v('region')))
    if (
      !r ||
      v('full_name').length < 3 ||
      v('full_address').length < 8 ||
      !/^5\d{9}$/.test(v('phone').replace(/\D/g, '').slice(-10))
    )
      return bad()
    const { error } = await catalogDb()
      .from('profiles')
      .upsert(
        {
          id: user.id,
          email: user.email,
          full_name: v('full_name').slice(0, 120),
          phone: v('phone').slice(0, 24),
          full_address: v('full_address').slice(0, 360),
          allergies: v('allergies').slice(0, 500) || null,
          city: 'İstanbul',
          city_id: city,
          district_id: r.district_id,
          district: r.district,
          neighborhood: r.name,
          neighborhood_id: r.id,
          ...measurements(f),
        },
        { onConflict: 'id' },
      )
    if (error) return bad()
    return Response.json({ ok: true })
  } catch {
    return bad()
  }
}
