import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Media from '../Media'
import { AD, useStore } from '../../data/store'
import { useUI } from '../../context/UIContext'
import { useGames, gameByName } from '../../hooks/useGames'
import { colors, todayStr } from '../../utils/helpers'
import { rkRows } from '../../utils/rankings'

const toPath = (l) => '/' + String(l || '#games').replace(/^#\/?/, '')

function Rankers({ s, games, open }) {
  const n = Math.max(1, Math.min(10, +s.count || 5))
  const gi = s.game ? games.findIndex((g) => g.n === s.game) : -1
  const rows = []
  if (gi > -1) rkRows(games, gi).slice(0, n).forEach((r) => rows.push({ n: r.n, st: r.stars, g: games[gi] }))
  else games.forEach((g, i) => { if (rows.length < n) { const r = rkRows(games, i)[0]; rows.push({ n: r.n, st: r.stars, g }) } })
  return (
    <div className="rk-s">
      {rows.map((r, i) => {
        const [a, b] = colors(r.g)
        return (
          <div className="rkc" key={i} style={{ '--a': a, '--b': b }} onClick={(e) => open(r.g.id, e)}>
            <em>{i + 1}</em><i>{r.n.charAt(0).toUpperCase()}</i><b>{r.n}</b>
            <small>{r.st.toLocaleString()} stars{gi < 0 ? ' · ' + r.g.n : ''}</small>
          </div>
        )
      })}
    </div>
  )
}

function Events({ s, games, open }) {
  const regs = AD.regs()
  const evs = AD.events().filter((e) => e.date >= todayStr()).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const f = evs[0]
  const g = f ? gameByName(games, f.game) || games[0] : games[0]
  if (!g) return <p className="pf-mut">No games yet.</p>
  const n = f ? regs.filter((r) => r.eventId === f.id).length : 0
  const col = f ? f.color : colors(g)[0]
  const boxes = f
    ? [['DATE', f.date], ['TIME', f.time], ['MODE', f.mode], ['SLOTS LEFT', Math.max(0, f.slots - n) + ' of ' + f.slots]]
    : [['DATE', 'Coming soon'], ['TIME', 'To be announced'], ['MODE', 'Solo · Duo · Squad'], ['SLOTS', 'Open soon']]
  const more = evs.slice(1, 1 + Math.max(0, Math.min(4, (+s.count || 3) - 1)))
  return (
    <div className="eb">
      <div className="eb-pic" onClick={(e) => open(g.id, e)}>
        <Media g={g} />
        <div className="eb-ov"><small>{f ? 'NEXT TOURNAMENT' : 'GAME SPOTLIGHT'}</small><b>{g.n}</b><span>{g.t || ''}</span></div>
      </div>
      <div className="eb-r">
        <div className="eb-bx">
          {boxes.map((b) => <div className="bx" key={b[0]} style={{ '--c1': col }}><small>{b[0]}</small><b>{b[1]}</b></div>)}
        </div>
        <button className="btn pri" onClick={(e) => open(g.id, e)}>{f ? 'Book your slot' : 'See the game'}</button>
        {more.length > 0 && (
          <div className="eb-more">
            {more.map((e) => {
              const gg = gameByName(games, e.game)
              const m = regs.filter((r) => r.eventId === e.id).length
              return (
                <div className="sc" key={e.id} style={{ '--c1': e.color }} onClick={(ev) => gg && open(gg.id, ev)}>
                  <div className="sc-i">{gg ? <Media g={gg} /> : '?'}</div>
                  <div><b>{e.game}</b><small>{e.date} · {e.time} · {e.mode}</small><small>{Math.max(0, e.slots - m)} slots left</small></div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

const News = ({ s }) => (
  <div className="nw-g">
    {String(s.text || '').split('\n').filter((x) => x.trim()).map((x, i) => <div className="nw" key={i}><i>{'✦'}</i><span>{x.trim()}</span></div>)}
  </div>
)

function Spot({ s, games, open }) {
  const n = Math.max(1, Math.min(8, +s.count || 4))
  return (
    <div className="sp-g">
      {games.slice(-n).reverse().map((g) => (
        <div className="sp" key={g.id} style={{ '--c1': colors(g)[0] }} onClick={(e) => open(g.id, e)}>
          <Media g={g} />
          <div className="sp-o"><b>{g.n}</b><small>{g.t || ''}</small></div>
        </div>
      ))}
    </div>
  )
}

function Custom({ s, go }) {
  return (
    <div className="cu">
      <div className="cu-t">
        {String(s.text || '').split('\n').filter((x) => x.trim()).map((x, i) => <p key={i}>{x}</p>)}
        {s.btn && <button className="btn pri" onClick={() => go(toPath(s.link))}>{s.btn}</button>}
      </div>
      {s.img && <div className="cu-i"><img src={s.img} alt="" /></div>}
    </div>
  )
}

/** "What is happening on Arena": the slider whose slides the admin edits on the Homepage admin page. */
export default function Highlights() {
  useStore()
  const games = useGames()
  const { openGame } = useUI()
  const navigate = useNavigate()
  const list = AD.slideList()
  const cfg = AD.cfg()
  const n = list.length
  const [i, setI] = useState(0)
  const hover = useRef(false)
  const idx = n ? Math.min(i, n - 1) : 0
  const go = (k) => n && setI(((k % n) + n) % n)

  const [tick, setTick] = useState(0) // restart autoplay after a manual click
  useEffect(() => {
    if (!cfg.auto || (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) || n < 2) return
    const t = setInterval(() => { if (!hover.current && !document.hidden) setI((x) => (x + 1) % n) }, cfg.speed * 1000)
    return () => clearInterval(t)
  }, [cfg.auto, cfg.speed, n, tick])
  const manual = (k) => { go(k); setTick((x) => x + 1) }

  const R = { rankers: Rankers, events: Events, news: News, spot: Spot, custom: Custom }
  return (
    <div className={'sl rv' + (n < 2 ? ' one' : '')} id="sl" onMouseEnter={() => (hover.current = true)} onMouseLeave={() => (hover.current = false)}>
      <div className="sl-tr" id="slTr" style={{ transform: `translateX(-${idx * 100}%)` }}>
        {n ? list.map((s) => {
          const C = R[s.type] || Custom
          return <div className="sl-s" key={s.id}><h3>{s.title || ''}</h3><p>{s.sub || ''}</p><C s={s} games={games} open={openGame} go={navigate} /></div>
        }) : <div className="sl-s"><h3>Highlights</h3><p>No slides yet. The admin can add some.</p></div>}
      </div>
      <button className="sl-b p" id="slP" aria-label="Previous slide" onClick={() => manual(idx - 1)}>&#8249;</button>
      <button className="sl-b n" id="slN" aria-label="Next slide" onClick={() => manual(idx + 1)}>&#8250;</button>
      <div className="sl-d" id="slD">
        {list.map((s, k) => <i key={s.id} className={k === idx ? 'on' : ''} onClick={() => manual(k)} />)}
      </div>
    </div>
  )
}
