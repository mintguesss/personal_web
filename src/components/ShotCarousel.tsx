'use client'
import { useCallback, useEffect, useRef, useState } from 'react'

export interface Shot { src: string; caption: string }

const DUR = 5000

/**
 * The cover plus screenshots, beside the title on a build's page. Changes every 5 s; stops while the pointer is
 * on it, while the tab is hidden, while the large view is open, and for people who ask for reduced motion.
 * One image is just a still cover. Click to see the full image; swipe on phones.
 */
export default function ShotCarousel({ shots, title }: { shots: Shot[]; title: string }) {
  const [cur, setCur] = useState(0)
  const [hover, setHover] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [big, setBig] = useState(false)
  const [still, setStill] = useState(false)
  const [wide, setWide] = useState<Record<number, boolean>>({})
  // Only the slides shown so far and the next one get a src, so a page doesn't pull every screenshot at once.
  const [reach, setReach] = useState(1)
  useEffect(() => setReach(r => Math.max(r, cur + 1)), [cur])
  const left = useRef({ cur: 0, ms: DUR })
  const x0 = useRef<number | null>(null)
  const frame = useRef<HTMLDivElement>(null)
  const swiped = useRef(false)
  const n = shots.length
  const paused = hover || hidden || big || still || n < 2

  useEffect(() => {
    setStill(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    const vis = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', vis)
    return () => document.removeEventListener('visibilitychange', vis)
  }, [])

  // Landscape shots near 16:10 fill the frame (cropped from the top); portrait or very wide ones show whole.
  const fit = useCallback((i: number, im: HTMLImageElement) => {
    if (!im.naturalWidth) return
    const r = im.naturalWidth / im.naturalHeight
    setWide(w => (w[i] === undefined ? { ...w, [i]: r >= 1.3 && r <= 2.1 } : w))
  }, [])
  // Images that finished loading before hydration never fire onLoad.
  useEffect(() => {
    frame.current?.querySelectorAll<HTMLImageElement>("img.shots-slide").forEach((im, i) => { if (im.complete) fit(i, im) })
  }, [fit])

  const go = useCallback((i: number) => setCur(((i % n) + n) % n), [n])

  // The timer keeps what was left of the current slide across a pause.
  useEffect(() => {
    if (paused) return
    const ms = left.current.cur === cur ? left.current.ms : DUR
    const t0 = Date.now()
    const t = setTimeout(() => go(cur + 1), ms)
    return () => { clearTimeout(t); left.current = { cur, ms: Math.max(0, ms - (Date.now() - t0)) } }
  }, [paused, cur, go])

  useEffect(() => {
    if (!big) return
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBig(false)
      if (e.key === 'ArrowLeft') go(cur - 1)
      if (e.key === 'ArrowRight') go(cur + 1)
    }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [big, cur, go])

  if (!n) return null
  const pad = (k: number) => String(k).padStart(2, '0')

  return (
    <div className={`shots${paused ? ' paused' : ''}`} style={{ '--dur': `${DUR}ms` } as React.CSSProperties}>
      <div
        className="shots-frame"
        ref={frame}
        tabIndex={0}
        role="group"
        aria-roledescription="carousel"
        aria-label={`${title} 畫面`}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onKeyDown={e => { if (e.key === 'ArrowLeft') go(cur - 1); if (e.key === 'ArrowRight') go(cur + 1); if (e.key === 'Enter') setBig(true) }}
        onPointerDown={e => { x0.current = e.clientX; swiped.current = false }}
        onPointerUp={e => {
          if (x0.current == null) return
          const dx = e.clientX - x0.current
          x0.current = null
          if (Math.abs(dx) > 40 && n > 1) { swiped.current = true; go(cur + (dx < 0 ? 1 : -1)) }
        }}
        onClick={e => { if (swiped.current || (e.target as HTMLElement).closest('button')) return; setBig(true) }}
      >
        {shots.map((s, i) => (
          <img
            key={s.src}
            src={i <= reach ? s.src : undefined}
            alt={s.caption || title}
            draggable={false}
            decoding="async"
            className={`shots-slide${i === cur ? ' on' : ''}${wide[i] ? ' wide' : ''}`}
            onLoad={e => fit(i, e.currentTarget)}
          />
        ))}
        {n > 1 && <>
          <button type="button" className="shots-arw p" aria-label="上一張" onClick={() => go(cur - 1)}>‹</button>
          <button type="button" className="shots-arw n" aria-label="下一張" onClick={() => go(cur + 1)}>›</button>
        </>}
      </div>
      {n > 1 && (
        <div className="shots-bar">
          <span className="shots-no">{pad(cur + 1)} / {pad(n)}</span>
          <span className="shots-cap">{shots[cur].caption}</span>
          <span className="shots-segs">
            {shots.map((s, i) => (
              <button key={s.src} type="button" aria-label={s.caption || `${i + 1}`} onClick={() => go(i)}
                className={`shots-seg${i < cur ? ' done' : ''}${i === cur ? ' on' : ''}`}>
                <i key={i === cur ? `on-${cur}` : 'off'} />
              </button>
            ))}
          </span>
        </div>
      )}
      {big && (
        <div className="shots-lb" role="dialog" aria-modal="true" aria-label={title} onClick={e => { if (e.target === e.currentTarget) setBig(false) }}>
          <button type="button" className="x" aria-label="關閉" onClick={() => setBig(false)}>×</button>
          {n > 1 && <button type="button" className="p" aria-label="上一張" onClick={() => go(cur - 1)}>‹</button>}
          <img src={shots[cur].src} alt={shots[cur].caption || title} />
          <p>{shots[cur].caption}{n > 1 ? `　${cur + 1} / ${n}` : ''}</p>
          {n > 1 && <button type="button" className="n" aria-label="下一張" onClick={() => go(cur + 1)}>›</button>}
        </div>
      )}
    </div>
  )
}
