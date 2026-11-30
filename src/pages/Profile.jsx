import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Media from '../components/Media'
import View from '../components/View'
import { AD, useStore } from '../data/store'
import { PTHEMES } from '../data/games'
import { useAuth } from '../context/AuthContext'
import { useUI } from '../context/UIContext'
import { useGames, gameByName } from '../hooks/useGames'
import { useMyProfile } from '../hooks/useMyProfile'
import { colors, fmtD } from '../utils/helpers'
import { BADGES, pStats, themeStyle } from '../utils/profile'

/** Number that counts up from 0 when the profile opens. */
function StatNum({ n, suffix = '' }) {
  const [v, setV] = useState(0)
  useEffect(() => {
    let raf
    const t0 = performance.now()
    const f = (t) => {
      const k = Math.min(1, (t - t0) / 900)
      setV(Math.round(n * (1 - Math.pow(1 - k, 3))))
      if (k < 1) raf = requestAnimationFrame(f)
    }
    raf = requestAnimationFrame(f)
    return () => cancelAnimationFrame(raf)
  }, [n])
  return <b>{v}{suffix}</b>
}

function MyGames({ user, games }) {
  const rs = AD.regs().filter((r) => String(r.user).toLowerCase() === user.toLowerCase()).sort((a, b) => String(b.at).localeCompare(String(a.at)))
  const ok = rs.filter((x) => x.status === 'Approved').length
  const text = rs.length
    ? `${rs.length} tournament${rs.length > 1 ? 's' : ''} joined · ${ok} approved · ${rs.length - ok} pending`
    : `Welcome, ${user}.`
  return (
    <>
      <p className="pgs" id="mgText">{text}</p>
      <div className="mg-grid" id="mgList">
        {rs.length ? rs.map((x) => {
          const g = gameByName(games, x.game)
          const c = g ? colors(g) : ['#6d3df0', '#1b0b52']
          const ev = AD.events().find((e) => e.id === x.eventId)
          return (
            <div className="mg" key={x.id} style={{ '--tc': ev ? ev.color : c[0], '--a': c[0], '--b': c[1] }}>
              <div className="mg-cov">{g ? <Media g={g} /> : <span>{x.game.slice(0, 2).toUpperCase()}</span>}</div>
              <div className="mg-in">
                <div className="mg-top"><b>{x.game}</b><span className={'mg-st ' + x.status}>{x.status}</span></div>
                <div className="mg-chips"><span>{x.date} · {x.time}</span><span>{x.mode}</span><span>Slot #{x.slot}</span></div>
                <div className="mg-id">
                  <div><small>Game ID</small>{x.gameId || '—'}</div>
                  <div><small>Username</small>{x.ign || '—'}</div>
                </div>
              </div>
            </div>
          )
        }) : (
          <div className="mg-empty">You have not joined any tournament yet.<br /><Link className="btn" to="/games">Browse games</Link></div>
        )}
      </div>
    </>
  )
}

export default function Profile() {
  useStore()
  const { user, logout } = useAuth()
  const { openPM, pm, accPreview } = useUI()
  const navigate = useNavigate()
  const games = useGames()
  const p = useMyProfile()
  const [tab, setTab] = useState('overview')
  const [xpOn, setXpOn] = useState(false)
  const rootRef = useRef(null)

  useEffect(() => { const t = requestAnimationFrame(() => setXpOn(true)); return () => cancelAnimationFrame(t) }, [])

  if (!user) {
    return (
      <View id="v-profile" bright style={themeStyle(0)}>
        <div className="pf" id="profRoot">
          <div className="pf-empty">
            <h2>Your Arena profile</h2>
            <p>Login to see your profile, your games and your achievements.</p>
            <button className="btn pri" onClick={() => navigate('/login')}>Login</button>
          </div>
        </div>
      </View>
    )
  }
  if (!p) {
    return <View id="v-profile" bright style={themeStyle(0)}><div className="pf" id="profRoot"><div className="pf-empty"><p>Loading your profile...</p></div></div></View>
  }

  const s = pStats(user)
  const cnt = {}
  s.rs.forEach((r) => { cnt[r.game] = (cnt[r.game] || 0) + 1 })
  let favs = []
  ;(p.fav || []).forEach((id) => { const g = games.find((x) => x.id === id); if (g) favs.push(g) })
  Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).forEach((n) => { const g = gameByName(games, n); if (g && !favs.includes(g)) favs.push(g) })
  favs = favs.slice(0, 3)
  const act = s.rs.slice().sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 6)
  const ini = (p.name || user).charAt(0).toUpperCase()
  const acc = pm.open && accPreview != null ? accPreview : p.accent || 0

  return (
    <View id="v-profile" bright style={themeStyle(acc)}>
      <div className="pf" id="profRoot" ref={rootRef}>
        <section className="pf-hero">
          <div className="pf-ptc">
            {Array.from({ length: 10 }, (_, i) => <i key={i} style={{ '--x': 8 + i * 9 + '%', '--d': 7 + (i % 4) * 2 + 's', '--dl': '-' + i * 1.3 + 's' }} />)}
          </div>
          <div className="pf-avw">
            <div className="pf-av">{p.pic ? <img src={p.pic} alt="" /> : ini}</div>
            <button className="pf-cam" id="pfCam" aria-label="Change profile photo" onClick={() => openPM('edit')}>{'✎'}</button>
          </div>
          <div className="pf-id">
            <h2>{p.name || user}</h2>
            <div className="pf-chips"><span>@{user}</span><span>Player ID {p.pid}</span><span>Member since {fmtD(p.created)}</span></div>
            <p className="pf-bio">{p.bio ? p.bio : 'Ready to compete. Add a bio in Edit profile.'}</p>
            <div className="pf-btns">
              <button className="btn" id="pfEdit" onClick={() => openPM('edit')}>Edit profile</button>
              <button className="btn" id="pfOut" onClick={() => { logout(); navigate('/') }}>Logout</button>
            </div>
          </div>
          <div className="pf-rank">
            <small>CURRENT RANK</small>
            <div className="pf-tier">{s.tier}</div>
            <div className="pf-xpb"><i style={{ width: xpOn ? Math.round(s.prog * 100) + '%' : undefined }} /></div>
            <small>{s.xp.toLocaleString()} XP{s.next ? ` · ${s.toNext} XP to ${s.next}` : ' · Max rank'}</small>
          </div>
        </section>

        <div className="pf-stats">
          {[['Tournaments joined', s.rs.length, ''], ['Wins', s.wins, ''], ['Losses', s.losses, ''], ['Win rate', s.pct, '%']].map((x, i) => (
            <div className="pf-st" style={{ '--i': i }} key={x[0]}><StatNum n={x[1]} suffix={x[2]} /><span>{x[0]}</span></div>
          ))}
        </div>

        <div className="pf-tabs">
          {[['overview', 'Overview'], ['games', 'My Games'], ['ach', 'Achievements']].map(([t, l]) => (
            <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{l}</button>
          ))}
        </div>

        <div className={'pf-panel' + (tab === 'overview' ? ' on' : '')}>
          <div className="pf-two">
            <div className="pf-card">
              <h3>Favourite games</h3>
              {favs.length ? favs.map((g) => {
                const c = colors(g)
                return (
                  <div className="pf-fav" key={g.id} style={{ '--a': c[0], '--b': c[1] }}>
                    <div className="pf-fc"><Media g={g} /></div>
                    <div><b>{g.n}</b><small>{cnt[g.n] || 0} tournament{(cnt[g.n] || 0) === 1 ? '' : 's'}</small></div>
                  </div>
                )
              }) : <p className="pf-mut">Join a tournament or pick favourites in Edit profile.</p>}
            </div>
            <div className="pf-card">
              <h3>Recent activity</h3>
              <ul className="pf-act">
                {act.map((r) => (
                  <li key={r.id}><i /><div><b>Joined {r.game}</b><small>{r.mode} · {r.date} {r.time} · Slot #{r.slot} · {r.status}</small></div></li>
                ))}
                <li><i /><div><b>Joined Arena</b><small>{fmtD(p.created)}</small></div></li>
              </ul>
            </div>
          </div>
        </div>

        <div className={'pf-panel' + (tab === 'games' ? ' on' : '')}>
          <MyGames user={user} games={games} />
        </div>

        <div className={'pf-panel' + (tab === 'ach' ? ' on' : '')}>
          <div className="pf-bds">
            {BADGES.map((b) => (
              <div key={b[0]} className={'pf-bd' + (b[3](s, p) ? ' on' : '')}><span>{b[1]}</span><b>{b[0]}</b><small>{b[2]}</small></div>
            ))}
          </div>
          <p className="pf-mut">Wins and losses are demo results, calculated for approved tournaments whose date has passed.</p>
        </div>
      </div>
    </View>
  )
}
