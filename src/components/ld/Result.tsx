'use client'
import { useEffect, useState } from 'react'
import { read, save } from '@/lib/ld/bag'
import { useRouter } from 'next/navigation'
export default function Result({
  oid,
  status,
  sandbox,
}: {
  oid: string
  status: string
  sandbox: boolean
}) {
  const router = useRouter(),
    [ticks, T] = useState(0)
  useEffect(() => {
    if (window.top !== window.self) {
      window.open(location.href, '_top')
      return
    }
    if (status === 'paid' && !sandbox && sessionStorage.getItem(oid) === JSON.stringify(read())) {
      save([])
      sessionStorage.removeItem(oid)
    }
    if (status === 'pending' && ticks < 12) {
      const t = setTimeout(() => {
        T((x) => x + 1)
        router.refresh()
      }, 3000)
      return () => clearTimeout(t)
    }
  }, [oid, status, sandbox, ticks, router])
  return (
    <div className="mb-5">
      {sandbox && <p>Test modunda gerçek sipariş oluşturulmaz.</p>}
      {status === 'pending' && (
        <button onClick={() => router.refresh()} className="underline">
          Durumu güncelle
        </button>
      )}
    </div>
  )
}
