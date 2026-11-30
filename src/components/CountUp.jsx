import { useEffect, useRef } from 'react'
import { DEMO_BASE } from '../config'
import { AD, useStore } from '../data/store'
import { useGames } from '../hooks/useGames'

/** Live numbers shown on the home and About pages. */
export function useHomeNums() {
  useStore()
  const games = useGames()
  return {
    players: DEMO_BASE.players + AD.profiles().length,
    tournaments: DEMO_BASE.tournaments + AD.events().length,
    games: games.length,
    joins: DEMO_BASE.joins + AD.regs().length,
  }
}

/**
 * A number that counts up when it scrolls into view (or every time `loopEl` iterates its float animation,
 * used by the floating hero stats) and animates again whenever the real value changes.
 */
export default function CountUp({ k, loop = false, delay = 0 }) {
  const ref = useRef(null)
  const nums = useHomeNums()
  const value = nums[k]
  const cur = useRef(0)
  const raf = useRef(0)
  const started = useRef(false)
  const mounted = useRef(false)

  const run = (to, from = cur.current) => {
    cancelAnimationFrame(raf.current)
    const t0 = performance.now()
    const f = (t) => {
      const p = Math.min(1, (t - t0) / 1500)
      cur.current = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)))
      if (ref.current) ref.current.textContent = cur.current.toLocaleString()
      if (p < 1) raf.current = requestAnimationFrame(f)
    }
    raf.current = requestAnimationFrame(f)
  }

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (loop) {
      // hero stats: count up again each time the card floats up
      const card = el.closest('.hf-s')
      const again = () => run(value, 0)
      card && card.addEventListener('animationiteration', again)
      const t = setTimeout(again, 3200)
      return () => { card && card.removeEventListener('animationiteration', again); clearTimeout(t); cancelAnimationFrame(raf.current) }
    }
    if (!window.IntersectionObserver) { run(value); started.current = true; return }
    const io = new IntersectionObserver((en) => {
      if (en[0].isIntersecting) { io.disconnect(); started.current = true; setTimeout(() => run(value), delay) }
    }, { threshold: 0.4 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf.current) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loop])

  // value changed after the first run: animate from the number on screen
  useEffect(() => {
    if (!mounted.current) { mounted.current = true; if (loop) return }
    if (started.current || loop) run(value)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return <b ref={ref}>0</b>
}
