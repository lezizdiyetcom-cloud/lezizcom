'use client'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
export default function Rail({ children, name }: { children: ReactNode; name: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [position, move] = useState(0)
  const [auto, A] = useState(true),
    [overflow, O] = useState(false),
    [hover, H] = useState(false)
  function step(n: number) {
    const el = ref.current
    if (!el || !el.firstElementChild) return
    const max = el.scrollWidth - el.clientWidth
    const width = el.firstElementChild.getBoundingClientRect().width + 24
    const target =
      n > 0 && el.scrollLeft >= max - 3
        ? 0
        : n < 0 && el.scrollLeft <= 2
          ? max
          : el.scrollLeft + n * width
    el.scrollTo({
      left: target,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) A(false)
    const el = ref.current!
    const update = () => {
      O(el.scrollWidth > el.clientWidth + 2)
      move((el.scrollLeft + el.clientWidth) / Math.max(1, el.scrollWidth))
    }
    const resize = new ResizeObserver(update)
    el.addEventListener('scroll', update, { passive: true })
    resize.observe(el)
    return () => {
      resize.disconnect()
      el.removeEventListener('scroll', update)
    }
  }, [])
  useEffect(() => {
    if (!auto || !overflow || hover) return
    const t = setInterval(() => {
      const box = ref.current?.getBoundingClientRect()
      if (box && box.top < innerHeight && box.bottom > 0 && !document.hidden) step(1)
    }, 5500)
    return () => clearInterval(t)
  }, [auto, overflow, hover])
  return (
    <div
      onMouseEnter={() => H(true)}
      onMouseLeave={() => H(false)}
      onFocusCapture={(e) => {
        if (ref.current?.contains(e.target)) A(false)
      }}
      aria-label={name}
      role="region"
    >
      {overflow && (
        <div className="mb-4 flex items-center justify-end gap-2">
          <div aria-hidden className="mr-4 h-0.5 flex-1 overflow-hidden rounded-full bg-current/15">
            <div
              className="h-full origin-left bg-current opacity-75"
              style={{ transform: 'scaleX(' + position + ')' }}
            />
          </div>
          {['Önceki', auto ? 'Durdur' : 'Oynat', 'Sonraki'].map((x, i) => (
            <button
              key={i}
              type="button"
              aria-label={name + ' · ' + x}
              className="grid size-10 cursor-pointer place-items-center rounded-full border border-current/30 transition hover:bg-ld-amber hover:text-black"
              onClick={() => {
                if (i === 1) A(!auto)
                else {
                  A(false)
                  step(i - 1)
                }
              }}
            >
              {i === 0 ? (
                <ArrowLeft size={18} />
              ) : i === 2 ? (
                <ArrowRight size={18} />
              ) : auto ? (
                <Pause size={14} />
              ) : (
                <Play size={14} />
              )}
            </button>
          ))}
        </div>
      )}
      <div
        ref={ref}
        className="grid snap-x snap-mandatory auto-cols-[100%] grid-flow-col items-stretch gap-6 overflow-x-auto py-2 [scrollbar-width:none] sm:auto-cols-[calc((100%-24px)/2)] lg:auto-cols-[calc((100%-48px)/3)] [&>*]:snap-start"
        onTouchStart={() => A(false)}
      >
        {children}
      </div>
    </div>
  )
}
