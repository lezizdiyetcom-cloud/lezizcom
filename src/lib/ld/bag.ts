'use client'
import { useSyncExternalStore } from 'react'
import { validInput, type Quote, type Selection } from './engine'
const key = 'leziz-diyet.cart.v4'
export type Row = { id: string; selection: Selection }
const empty: Row[] = []
let previous: string | null = null
let snapshot = empty
export function read(): Row[] {
  try {
    const raw = localStorage.getItem(key)
    if (raw === previous) return snapshot
    const parsed: unknown = JSON.parse(raw ?? '[]')
    snapshot = Array.isArray(parsed)
      ? parsed.filter((x) => typeof x?.id === 'string' && validInput(x.selection)).slice(0, 50)
      : empty
    previous = raw
    return snapshot
  } catch {
    return empty
  }
}
function subscribe(fn: () => void) {
  window.addEventListener('storage', fn)
  window.addEventListener('ld-bag', fn)
  return () => {
    window.removeEventListener('storage', fn)
    window.removeEventListener('ld-bag', fn)
  }
}
export function useBag() {
  return useSyncExternalStore(subscribe, read, () => empty)
}
export function save(rows: Row[]) {
  if (rows.length > 50) throw new Error('Sepete en fazla 50 ayrı seçim eklenebilir.')
  try {
    localStorage.setItem(key, JSON.stringify(rows))
  } catch {
    throw new Error('Sepet kaydedilemedi. Tarayıcının site verileri iznini kontrol et.')
  }
  window.dispatchEvent(new Event('ld-bag'))
}
export function put(selection: Selection, id?: string) {
  const rows = read()
  if (id && !rows.some((x) => x.id === id)) throw new Error('Bu satır artık sepette değil.')
  save(
    id
      ? rows.map((x) => (x.id === id ? { id, selection } : x))
      : [
          ...rows,
          {
            id:
              globalThis.crypto.randomUUID?.() ??
              Array.from(globalThis.crypto.getRandomValues(new Uint32Array(4))).join('-'),
            selection,
          },
        ],
  )
}
export type Answer = { price: Quote } | { error: string }
export async function check(items: Selection[], signal?: AbortSignal): Promise<Answer[]> {
  const res = await fetch('/api/sepet', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(items),
    cache: 'no-store',
    signal,
  })
  if (!res.ok) throw new Error('Güncel fiyatlar doğrulanamadı. Lütfen tekrar dene.')
  return res.json()
}
