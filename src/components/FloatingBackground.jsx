import { useEffect, useRef } from 'react'

/* Floating glass shapes that drift upward behind every page (pure CSS animation, no video).
   One shape per lane across the width, same speed, evenly spaced phases, so the window stays covered. */
const S = 'fill="url(#abGl)" stroke="url(#abSt)" stroke-width="2.4" stroke-linejoin="round"'
const HL = 'stroke="#fff" stroke-opacity=".45" stroke-width="2.4" fill="none" stroke-linecap="round"'
const SHAPES = {
  o: `<circle cx="32" cy="32" r="24" ${S}/><path d="M17 27a17 17 0 0 1 19-12" ${HL}/>`,
  t: `<polygon points="32,8 57,53 7,53" ${S}/><path d="M32 17 18 43" ${HL}/>`,
  s: `<rect x="17" y="6" width="38" height="38" rx="8" fill="rgba(116,59,255,.10)" stroke="url(#abSt)" stroke-width="1.5" opacity=".7"/><rect x="8" y="16" width="38" height="38" rx="8" ${S}/><path d="M14 26a9 9 0 0 1 7-8" ${HL}/>`,
  x: '<g stroke-linecap="round"><path d="M15 15 49 49M49 15 15 49" stroke="url(#abSt)" stroke-width="9"/><path d="M15 15 49 49M49 15 15 49" stroke="#fff" stroke-opacity=".22" stroke-width="3.5"/></g>',
  a: '<path transform="translate(2 4) scale(2.45)" d="M12 1.5 23 22.5h-5.2L12 11.2 6.2 22.5H1z" fill="url(#abGd)" stroke="#D8B45A" stroke-opacity=".7" stroke-width=".7" stroke-linejoin="round"/>',
}
const ORDER = ['o', 't', 's', 'x', 'a', 't', 'o', 'x', 's', 'a', 'o', 's', 't', 'x', 'a']
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }

const N = typeof window !== 'undefined' && window.innerWidth < 700 ? 10 : 15
const D = 32
const items = Array.from({ length: N }, (_, i) => {
  const k = ORDER[i % ORDER.length]
  const lane = (i * (N === 15 ? 4 : 3)) % N
  return {
    k,
    style: {
      '--x': (4 + lane * (92 / (N - 1))).toFixed(1) + '%',
      '--d': D + 's',
      '--dl': (-(i * D) / N).toFixed(2) + 's',
      '--sw': (6 + rnd(i) * 4).toFixed(1) + 's',
      '--sd': '-' + (rnd(i + 3) * 6).toFixed(1) + 's',
      '--r0': Math.round(rnd(i + 5) * 120 - 60) + 'deg',
      '--r1': Math.round(rnd(i + 7) * 120 + 120) + 'deg',
      '--sy': Math.round(6 + i * (88 / N)) + '%',
    },
  }
})

export default function FloatingBackground() {
  const box = useRef(null)
  useEffect(() => {
    const h = () => box.current && box.current.classList.toggle('pause', document.hidden)
    document.addEventListener('visibilitychange', h)
    return () => document.removeEventListener('visibilitychange', h)
  }, [])
  return (
    <div id="arenaBg" ref={box} aria-hidden="true">
      <svg className="defs" aria-hidden="true">
        <defs>
          <linearGradient id="abGl" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".30" />
            <stop offset=".45" stopColor="#9B6BFF" stopOpacity=".16" />
            <stop offset="1" stopColor="#398BFF" stopOpacity=".12" />
          </linearGradient>
          <linearGradient id="abSt" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#9B6BFF" />
            <stop offset="1" stopColor="#398BFF" />
          </linearGradient>
          <linearGradient id="abGd" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F3DFA0" />
            <stop offset=".5" stopColor="#D8B45A" />
            <stop offset="1" stopColor="#8d6c25" />
          </linearGradient>
        </defs>
      </svg>
      {items.map((s, i) => (
        <div key={i} className={'sh' + (s.k === 'a' ? ' g' : '')} style={s.style}>
          <svg viewBox="0 0 64 64" dangerouslySetInnerHTML={{ __html: SHAPES[s.k] }} />
        </div>
      ))}
    </div>
  )
}
