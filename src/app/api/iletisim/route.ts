import { catalogDb } from '@/lib/ld/catalog'
const hits = new Map<string, number>()
export async function POST(req: Request) {
  const fail = (status: number) => Response.json({ ok: false }, { status })
  if (req.headers.get('x-ld') !== '1' || Number(req.headers.get('content-length')) > 16000)
    return fail(400)
  try {
    const form = await req.formData(),
      get = (key: string) => String(form.get(key) || '').trim()
    const full_name = get('full_name'),
      email = get('email').toLowerCase(),
      phone = get('phone'),
      message = get('message')
    if (
      get('website') ||
      full_name.length < 2 ||
      full_name.length > 90 ||
      email.length > 200 ||
      !/^\S+@[^@\s]+\.\S+$/.test(email) ||
      (phone && !/^[+0-9 ()-]{10,24}$/.test(phone)) ||
      message.length < 10 ||
      message.length > 2000
    )
      return fail(400)
    const now = Date.now()
    for (const [id, time] of hits) if (now - time > 30000) hits.delete(id)
    if (hits.has(email) || hits.size > 2000) return fail(429)
    hits.set(email, now)
    const { error } = await catalogDb()
      .from('ld_contact_messages')
      .insert({ full_name, email, phone, message })
    if (error) {
      hits.delete(email)
      return fail(503)
    }
    return Response.json({ ok: true })
  } catch {
    return fail(503)
  }
}
