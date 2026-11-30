import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AD, useStore } from '../data/store'
import { useAuth } from '../context/AuthContext'
import { useUI } from '../context/UIContext'
import { useGames } from '../hooks/useGames'
import { hexA, lum } from '../utils/helpers'
import Media from './Media'

function themeVars(e) {
  if (!e) return {}
  const c = e.color
  const light = lum(c) > 0.55
  return {
    '--gbg': light ? c : `linear-gradient(160deg,${c} 0%,#0b0620 92%)`,
    '--gfg': light ? '#0a0a0a' : '#ffffff',
    '--gink': light ? c : '#0b0620',
    '--gcard': light ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.14)',
  }
}

/** Full-screen game page that opens from a card, a CD or a slide: lists tournaments and books slots. */
export default function GameDetail() {
  useStore()
  const { detail, closeGame } = useUI()
  const { user } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const games = useGames()
  const [last, setLast] = useState(null)
  const [gid, setGid] = useState('')
  const [gun, setGun] = useState('')
  const [err, setErr] = useState('')

  const cur = games.find((x) => x.id === detail.id)
  const g = cur || last
  const open = !!cur

  useEffect(() => {
    if (!cur) return
    setLast(cur)
    setErr('')
    const old = user && AD.regs().find((r) => r.user === user && r.game.toLowerCase() === cur.n.toLowerCase() && r.gameId)
    setGid(old ? old.gameId : '')
    setGun(old ? old.ign || '' : '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detail.id])

  useEffect(() => { closeGame() }, [pathname, closeGame])
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') closeGame() }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [closeGame])

  const evs = g ? AD.events().filter((e) => e.game.toLowerCase() === g.n.toLowerCase()) : []
  const all = AD.regs()

  const join = (ev) => {
    if (!user) { closeGame(); navigate('/login'); return }
    if (!/^\d{4,15}$/.test(gid.trim())) { setErr('Enter your Game ID using numbers only (4 to 15 digits).'); return }
    if (!/^[A-Za-z][A-Za-z0-9_. \-]{2,23}$/.test(gun.trim())) { setErr('Game username must be 3 to 24 characters and start with a letter.'); return }
    setErr('')
    const r = AD.join(ev, user, { gameId: gid.trim(), ign: gun.trim() })
    if (r === 'full') setErr('Sorry, this tournament just became full.')
  }

  const style = { '--cx': detail.x + 'px', '--cy': detail.y + 'px', ...(open ? themeVars(evs[0]) : {}) }
  return (
    <div id="gdet" className={open ? 'open' : ''} style={style}>
      <button className="btn gx" id="gxb" onClick={closeGame}>✕ Close</button>
      <div className="gdi" id="gdi" style={g ? { background: `linear-gradient(135deg,${g.c})` } : undefined}>{g && <Media g={g} full />}</div>
      <h2 id="gdn">{g ? g.n : ''}</h2>
      <p id="gdm">{g ? `${g.t} · ${g.m}` : ''}</p>
      <div id="gform" style={{ display: evs.length ? 'grid' : 'none' }}>
        <input id="gid" inputMode="numeric" maxLength={15} placeholder="Game ID (numbers only)" autoComplete="off" value={gid} onChange={(e) => setGid(e.target.value)} />
        <input id="gun" maxLength={24} placeholder="Game username" autoComplete="off" value={gun} onChange={(e) => setGun(e.target.value)} />
      </div>
      <div id="gerr">{err}</div>
      <div id="gev">
        {evs.length ? evs.map((e) => {
          const rs = all.filter((r) => r.eventId === e.id)
          const n = rs.length
          const mine = !!user && rs.some((r) => r.user === user)
          const full = n >= e.slots
          return (
            <div className="ev" key={e.id} style={{ '--tc': e.color, background: `linear-gradient(90deg,${hexA(e.color, 0.35)},var(--gcard,rgba(0,0,0,.08)))` }}>
              <div>
                <b>{e.date} · {e.time} · {e.mode}</b>
                <small>{e.theme} · {full ? 'No slots left' : `${e.slots - n} of ${e.slots} slots left`}</small>
              </div>
              <button className="btn" disabled={mine || full} onClick={() => join(e)}>{mine ? 'Joined ✓' : full ? 'Full' : 'Join'}</button>
            </div>
          )
        }) : <p>No tournaments scheduled for this game yet.</p>}
      </div>
    </div>
  )
}
