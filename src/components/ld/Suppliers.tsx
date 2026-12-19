import SupplierStrip from './SupplierStrip'
import { content } from '@/lib/ld/content'
export type { Supplier } from '@/lib/ld/content'
export default async function Suppliers({ detail = false }: { detail?: boolean }) {
  const items = (await content('brands')) as import('@/lib/ld/content').Supplier[]
  if (!items.length) return null
  return <SupplierStrip items={items} detail={detail} />
}
