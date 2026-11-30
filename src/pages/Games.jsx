import { useEffect, useMemo, useRef } from 'react'
import View from '../components/View'
import Media from '../components/Media'
import { useUI } from '../context/UIContext'
import { useGames } from '../hooks/useGames'

const HT = [28, 32.5, 37, 41.5, 46, 50.5]
const PAD = 76
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

/** Hover effect: the title scrambles then settles on the game name. */
function scramble(el, txt) {
  clearInterval(el._t)
  let n = 0
  el._t = setInterval(() => {
    n += 0.5
    el.textContent = txt.split('').map((c, i) => (c === ' ' || i < n ? c : AZ[(Math.random() * 26) | 0])).join('')
    if (n >= txt.length) clearInterval(el._t)
  }, 35)
}

/**
 * Games page: an endless, draggable strip of game cards. Cards near the right edge are taller, the strip skews with
 * speed, and a "View game" pill follows the cursor. Layout is React; the 60fps motion is a requestAnimationFrame loop.
 */
export default function Games() {
  const games = useGames()
  const { openGame } = useUI()
  const gm = useRef(null), trk = useRef(null), big = useRef(null), pill = useRef(null)
  const live = useRef({ games })
  live.current.games = games

  const copies = Math.max(4, games.length ? Math.ceil(400 / (games.length * 22)) : 4)
  const cards = useMemo(() => {
    const arr = []
    for (let c = 0; c < copies; c++) games.forEach((g, k) => arr.push([g, k, c]))
    return arr
  }, [games, copies])

  useEffect(() => {
    const T = trk.current
    // the Games page never scrolls vertically: wheel / drag only moves the strip (no empty space below)
    const de = document.documentElement
    const prevOv = de.style.overflow
    de.style.overflow = 'hidden'
    scrollTo(0, 0)
    const S = { gx: 0, gv: 0, drag: null, moved: 0, hov: null, px: 0, py: 0, tx: 0, ty: 0 }
    let raf = 0
    const onDown = (e) => { S.drag = e.clientX; S.moved = 0 }
    const onMove = (e) => {
      S.tx = e.clientX; S.ty = e.clientY
      if (S.drag !== null) { const dx = e.clientX - S.drag; S.gx += dx; S.gv = dx; S.drag = e.clientX; S.moved += Math.abs(dx) }
      const c = e.target.closest ? e.target.closest('.gc') : null
      if (c && c !== S.hov) { S.hov = c; scramble(c.querySelector('b'), live.current.games[c.dataset.i].n.toUpperCase()) }
      else if (!c) S.hov = null
      pill.current && pill.current.classList.toggle('on', !!S.hov)
    }
    const onUp = (e) => {
      const was = S.drag !== null
      S.drag = null
      if (was && S.moved < 6 && S.hov) { const g = live.current.games[S.hov.dataset.i]; g && openGame(g.id, e) }
    }
    const onWheel = (e) => {
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      S.gv = Math.max(-40, Math.min(40, S.gv - d * 0.12))
    }
    gm.current.addEventListener('pointerdown', onDown)
    gm.current.addEventListener('wheel', onWheel, { passive: true })
    addEventListener('pointermove', onMove)
    addEventListener('pointerup', onUp)

    const loop = () => {
      raf = requestAnimationFrame(loop)
      const cs = [...T.children]
      const games = live.current.games
      const n = games.length || 1
      const s = S.drag === null ? -0.7 + S.gv : S.gv
      if (S.drag === null) { S.gx += s; S.gv *= 0.94 }
      const W = games.length && cs[games.length] ? cs[games.length].offsetLeft - cs[0].offsetLeft : T.scrollWidth / copies
      if (S.gx < -W) S.gx += W
      if (S.gx > 0) S.gx -= W
      const sk = Math.max(-14, Math.min(14, s * 0.9))
      T.style.transform = `translate3d(${S.gx}px,0,0) skewX(${sk * 0.5}deg)`
      big.current.style.transform = `skewX(${sk}deg)`
      const cw = W / n, vw = innerWidth
      for (let q = 0; q < cs.length; q++) {
        const t = Math.max(0, Math.min(1, (q * cw + S.gx + cw / 2) / vw))
        cs[q].firstChild.style.height = Math.round(PAD + cw * (0.92 + 0.4 * t)) + 'px'
      }
      S.px += (S.tx - S.px) * 0.2; S.py += (S.ty - S.py) * 0.2
      pill.current.style.setProperty('--x', S.px + 14 + 'px')
      pill.current.style.setProperty('--y', S.py + 14 + 'px')
    }
    loop()
    const gmEl = gm.current
    return () => {
      de.style.overflow = prevOv
      cancelAnimationFrame(raf)
      gmEl.removeEventListener('pointerdown', onDown)
      gmEl.removeEventListener('wheel', onWheel)
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerup', onUp)
    }
  }, [copies, openGame])

  return (
    <>
      <View id="v-games">
        <div className="gm" id="gm" ref={gm}>
          <div className="trk" id="trk" ref={trk}>
            {cards.map(([g, k, c]) => (
              <div className="gc" key={c + g.id} data-i={k}>
                <div className="gi" style={{ '--h': HT[k % HT.length] + 'vh', background: `linear-gradient(135deg,${g.c})` }}>
                  <Media g={g} />
                </div>
                <div className="gt"><b>{g.n.toUpperCase()}</b><small>{g.t}</small></div>
              </div>
            ))}
          </div>
          <h2 className="big" id="big" ref={big}>GAMES</h2>
          <div className="gf">
            <span>© 2026 Arena</span>
            <span className="gmid"><b>ARENA TOURNAMENTS©</b> Pick a game, join a tournament and climb the rankings.</span>
            <span>Drag · Scroll · Click a game</span>
          </div>
        </div>
      </View>
      <div className="pill" id="pill" ref={pill}>View game</div>
    </>
  )
}
