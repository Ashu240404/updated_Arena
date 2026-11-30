import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Tiles } from '../../components/admin/ui'
import { AD, useStore } from '../../data/store'
import { THEMES, themeIdx } from '../../data/games'
import { evState } from '../../utils/admin'
import { hexA } from '../../utils/helpers'

export default function History() {
  useStore()
  const navigate = useNavigate()
  const [tab, setTab] = useState('all')
  const regs = AD.regs(), cnt = {}
  regs.forEach((r) => { cnt[r.eventId] = (cnt[r.eventId] || 0) + 1 })
  const st = AD.events().map((e) => ({ ...e, s: evState(e), n: cnt[e.id] || 0 }))
  const done = st.filter((e) => e.s === 'done'), upc = st.filter((e) => e.s !== 'done')
  const tot = done.reduce((s, e) => s + e.n, 0)
  const fill = st.length ? Math.round((st.reduce((s, e) => s + Math.min(1, e.n / e.slots), 0) / st.length) * 100) : 0
  const g = {}
  st.forEach((e) => {
    const x = g[e.game] || (g[e.game] = { n: e.game, d: 0, u: 0, p: 0, f: 0, c: 0 })
    if (e.s === 'done') x.d++; else x.u++
    x.p += e.n; x.f += Math.min(1, e.n / e.slots); x.c++
  })
  const key = (e) => e.date + ' ' + e.time
  let l = st.filter((e) => tab === 'all' || (tab === 'up' ? e.s !== 'done' : e.s === 'done'))
  l = l.filter((e) => e.s !== 'done').sort((a, b) => key(a).localeCompare(key(b))).concat(l.filter((e) => e.s === 'done').sort((a, b) => key(b).localeCompare(key(a))))

  return (
    <div className="apage on">
      <h1 className="ph">History</h1>
      <p className="phs">Tournaments conducted and upcoming, game by game.</p>
      <Tiles id="hTiles" items={[['Tournaments conducted', done.length], ['Upcoming tournaments', upc.length], ['Players in conducted', tot], ['Average slots filled', fill + '%']]} />
      <div className="stack">
        <div className="card glass">
          <h2>Games history</h2>
          <div className="tbl">
            <table>
              <thead><tr><th>Game</th><th>Conducted</th><th>Upcoming</th><th>Players joined</th><th>Average slots filled</th></tr></thead>
              <tbody id="hGames">
                {Object.keys(g).length ? Object.keys(g).map((k) => {
                  const x = g[k]
                  return <tr key={k}><td><b>{x.n}</b></td><td>{x.d}</td><td>{x.u}</td><td>{x.p}</td><td>{Math.round((x.f / x.c) * 100)}%</td></tr>
                }) : <tr><td colSpan={5} className="empty">No tournaments yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card glass">
          <h2>Tournaments</h2>
          <div className="htabs">
            {[['all', 'All'], ['up', 'Upcoming'], ['done', 'Completed']].map(([h, label]) => <button key={h} className={'htab' + (tab === h ? ' on' : '')} onClick={() => setTab(h)}>{label}</button>)}
          </div>
          <div className="evs" id="hList">
            {l.length ? l.map((e) => {
              const T = THEMES[themeIdx(e.theme, e.color)]
              return (
                <div className="ev glass" key={e.id} style={{ '--tc': e.color, background: `linear-gradient(135deg,${hexA(T[1], 0.28)},rgba(8,8,23,.72))` }}>
                  <div className="evh"><b>{e.game}</b><span className="tag">{e.mode}</span><span className={'tag ' + (e.s === 'done' ? 'done' : 'open')}>{e.s === 'done' ? 'Completed' : e.s === 'today' ? 'Today' : 'Upcoming'}</span></div>
                  <div className="mut">{e.date} {e.time} · {e.theme}</div>
                  <div className="meter"><i style={{ width: Math.min(100, (e.n / e.slots) * 100) + '%' }} /></div>
                  <div className="row">
                    <span>{e.n} / {e.slots} players</span>
                    {e.s === 'done' ? <span className="mut">Finished</span> : <button className="btn sm" onClick={() => navigate('/admin/tournaments', { state: { edit: e.id } })}>Edit</button>}
                  </div>
                </div>
              )
            }) : <div className="empty">Nothing here yet.</div>}
          </div>
        </div>
      </div>
    </div>
  )
}
