import { useState } from 'react'
import { Link } from 'react-router-dom'
import GoldenA from '../components/GoldenA'
import View from '../components/View'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../data/store'
import { useGames } from '../hooks/useGames'
import { colors, mixW, rgbs } from '../utils/helpers'
import { rkRows } from '../utils/rankings'

function Podium({ r, cl, label }) {
  if (!r) return null
  return (
    <div className={'rb-col ' + cl}>
      <div className="rb-lab">{label}</div>
      <div className="rb-card">
        {cl === 'p1' && (
          <svg className="rb-crown" viewBox="0 0 48 30" aria-hidden="true"><path d="M3 26 6 6l10 10L24 3l8 13L42 6l3 20z" fill="url(#goldG)" /></svg>
        )}
        <div className="rb-av">{r.n.charAt(0).toUpperCase()}</div>
        <b>{r.n}</b>
        <small>{r.stars.toLocaleString()} Stars</small>
      </div>
    </div>
  )
}

/** Leaderboard per game: podium for the top 3, searchable table for the rest (demo scores). */
export default function Rankings() {
  useStore()
  const { user } = useAuth()
  const games = useGames()
  const [idx, setIdx] = useState(0)
  const [q, setQ] = useState('')
  const gi = idx >= games.length ? 0 : idx
  const g = games[gi]

  if (!g) {
    return <View id="v-rankings" bright><div className="rb" id="rkRoot"><div className="rb-empty" style={{ padding: 60, gridColumn: '1/-1' }}>No games yet.</div></div></View>
  }

  const [ca, cb] = colors(g)
  const rows = rkRows(games, gi)
  const needle = q.trim().toLowerCase()
  const list = needle ? rows.filter((r) => r.n.toLowerCase().includes(needle)) : rows.slice(3)

  const viewVars = { '--b1': rgbs(ca), '--b2': rgbs(mixW(ca, 0.45)), '--b3': rgbs(mixW(cb, 0.55)) }
  const rootVars = { '--a': ca, '--b': cb, '--ra': rgbs(ca), '--rb': rgbs(mixW(cb, 0.4)) }

  return (
    <View id="v-rankings" bright style={viewVars}>
      <div className="rb" id="rkRoot" style={rootVars}>
        <aside className="rb-side">
          <div className="rb-brand"><GoldenA className="s" />Arena</div>
          {games.map((x, i) => {
            const [a, b] = colors(x)
            return (
              <button key={x.id} className={'rb-tab' + (i === gi ? ' on' : '')} style={{ '--a': a, '--b': b }} onClick={() => { setIdx(i); setQ('') }}>
                <i />{x.n}
              </button>
            )
          })}
          <div className="rb-user">
            <span className="rb-av s">{user ? user.charAt(0).toUpperCase() : '?'}</span>
            <div>
              <b>{user || 'Guest'}</b>
              <small>{user ? 'Pro Member' : <Link to="/login">Login</Link>}</small>
            </div>
          </div>
        </aside>
        <div className="rb-main">
          <div className="rb-art" style={g.src ? { backgroundImage: `url("${g.src}")` } : undefined} />
          <div className="rb-head">
            <div>
              <h2>Global Leaderboard</h2>
              <p>{g.n} Championship | Season 1 <span className="demo">Demo scores</span></p>
            </div>
            <input id="rkQ" className="rb-search" placeholder="Search player..." value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div className="rb-pod">
            <Podium r={rows[1]} cl="p2" label="Rank 2" />
            <Podium r={rows[0]} cl="p1" label="Rank 1" />
            <Podium r={rows[2]} cl="p3" label="Rank 3" />
          </div>
          <div className="rb-hd"><span>RANK</span><span>PLAYER</span><span className="rb-t">TIER</span><span>WIN RATE</span><span>STARS</span></div>
          <div className="rb-tbl" id="rbRows">
            {list.length ? list.map((r, ix) => {
              const k = r.i + 1
              return (
                <div className="rb-row" key={r.n} style={{ '--i': ix }}>
                  <span>#{k < 10 ? '0' : ''}{k}</span>
                  <span className="rb-pl"><i>{r.n.charAt(0).toUpperCase()}</i>{r.n}</span>
                  <span className="rb-t">{r.tier}</span>
                  <span className="rb-wr">{r.wr.toFixed(1)}%<span className="rb-bar"><b style={{ width: r.wr.toFixed(1) + '%' }} /></span></span>
                  <span className="rb-st">{r.stars.toLocaleString()} <em className={['up', 'dn', 'fl'][r.tr]}>{['▲', '▼', '–'][r.tr]}</em></span>
                </div>
              )
            }) : <div className="rb-empty">No player found.</div>}
          </div>
        </div>
      </div>
    </View>
  )
}
