import { manager } from '@/lib/ld/access'
import Console from './Console'
import './admin.css'
export const metadata = { title: 'Leziz Diyet • Yönetim', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'
export default async function Admin() {
  const user = await manager().catch(() => null)
  return <Console email={user?.email || ''} configured={!!process.env.LD_ADMIN_UIDS?.trim()} />
}
