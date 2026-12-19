import 'server-only'
import { current } from './session'
export async function manager() {
  const ids = (process.env.LD_ADMIN_UIDS || '')
    .split(',')
    .map((x) => x.trim().toLowerCase())
    .filter((x) => /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(x))
  if (!ids.length) return null
  const u = await current()
  return u && u.email_confirmed_at && !u.is_anonymous && ids.includes(u.id) ? u : null
}
