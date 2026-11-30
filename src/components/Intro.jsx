import { useEffect, useRef, useState } from 'react'
import { useUI } from '../context/UIContext'
import GoldenA from './GoldenA'

/*
 * Opening animation: black screen, a golden dot blinks, grows into the "A", then the page behind is revealed
 * through the A-shaped hole of the black overlay (clip-path), which grows until it covers the screen.
 */
const P = [[12, 1.5], [23, 22.5], [17.8, 22.5], [12, 11.2], [6.2, 22.5], [1, 22.5]]
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export default function Intro() {
  const { setIntroDone } = useUI()
  const [gone, setGone] = useState(false)
  const overlay = useRef(null)
  const logo = useRef(null)

  useEffect(() => {
    const finish = () => { setGone(true); setIntroDone(true); document.documentElement.style.overflow = '' }
    if (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) { finish(); return }
    const de = document.documentElement
    de.style.overflow = 'hidden'
    const W = innerWidth, H = innerHeight, cx = W / 2, cy = H / 2
    const k0 = 7
    const k1 = Math.max((W / 2 + 0.262 * H) / 2.36, H / 2.6) * 1.2
    const D = 1300, HOLD = 1700
    let start = null, raf = 0, dead = false
    const frame = (ts) => {
      if (dead) return
      if (start === null) start = ts
      const t = Math.min(1, (ts - start) / D), e = ease(t)
      const k = k0 * Math.pow(k1 / k0, e), oy = cy - 6 * k * (1 - e)
      let d = `M0 0H${W}V${H}H0Z`
      P.forEach((q, i) => { d += (i ? 'L' : 'M') + (cx + (q[0] - 12) * k).toFixed(1) + ' ' + (oy + (q[1] - 6) * k).toFixed(1) })
      if (overlay.current) overlay.current.style.clipPath = `path(evenodd,"${d}Z")`
      if (t < 1) raf = requestAnimationFrame(frame)
      else finish()
    }
    const timer = setTimeout(() => {
      logo.current && logo.current.classList.add('out')
      raf = requestAnimationFrame(frame)
    }, HOLD)
    return () => { dead = true; clearTimeout(timer); cancelAnimationFrame(raf); de.style.overflow = '' }
  }, [setIntroDone])

  if (gone) return null
  return (
    <>
      <div className="intro" id="intro" ref={overlay} />
      <div id="introDot" aria-hidden="true" />
      <div id="introLogo" ref={logo} aria-hidden="true"><GoldenA /></div>
    </>
  )
}
