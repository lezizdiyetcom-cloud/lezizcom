import HomePage from '../page'
import './ates.css'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Leziz Diyet · Gün batımı', robots: { index: false } }
export default function Warm() {
  return (
    <div className="ld-warm">
      <HomePage />
    </div>
  )
}
