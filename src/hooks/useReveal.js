import { useEffect } from 'react'

/** Adds the "in" class to every `.rv` element inside `ref` when it scrolls into view. */
export function useReveal(ref, deps = []) {
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const els = [...root.querySelectorAll('.rv:not(.in)')]
    els.forEach((el, i) => { el.style.transitionDelay = (i % 4) * 0.08 + 's' })
    if (!window.IntersectionObserver) { els.forEach((el) => el.classList.add('in')); return }
    const io = new IntersectionObserver((en) => {
      en.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target) } })
    }, { threshold: 0.15 })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
