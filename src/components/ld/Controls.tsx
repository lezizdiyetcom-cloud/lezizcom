'use client'
import { Minus, Plus } from 'lucide-react'
import { useState } from 'react'
export function Count({
  value,
  set,
  name,
  min = 0,
}: {
  value: number
  set: (v: number) => void
  name: string
  min?: number
}) {
  return (
    <div className="inline-flex shrink-0 items-center rounded-xl border border-ld-border bg-white text-sm font-bold text-ld-petrol-dark">
      <button
        type="button"
        aria-label={name + ' azalt'}
        disabled={value <= min}
        onClick={() => set(value - 1)}
        className="grid size-10 cursor-pointer place-items-center disabled:opacity-30"
      >
        <Minus size={16} />
      </button>
      <span className="min-w-6 text-center tabular-nums">{value}</span>
      <button
        type="button"
        aria-label={name + ' artır'}
        disabled={value >= 99}
        onClick={() => set(value + 1)}
        className="grid size-10 cursor-pointer place-items-center disabled:opacity-30"
      >
        <Plus size={16} />
      </button>
    </div>
  )
}
export function Cover({ url, title }: { url: string | null; title: string }) {
  const [failed, setFailed] = useState(false)
  return (
    <img
      src={!failed && url ? url : '/leziz-hero.png'}
      alt={title}
      onError={() => setFailed(true)}
      loading="lazy"
      className={
        'size-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105 ' +
        (failed || !url ? 'object-[92%_center]' : '')
      }
    />
  )
}
export const primary =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-ld-petrol px-5 py-3 text-sm font-bold text-white transition hover:bg-ld-petrol-dark disabled:opacity-50 cursor-pointer'
export const outline =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-ld-petrol/30 px-5 py-3 text-sm font-bold text-ld-petrol hover:bg-ld-sky-soft disabled:opacity-50 cursor-pointer'
