import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Tiles, Msg } from '../../components/admin/ui'
import { AD, useStore } from '../../data/store'
import { useGames } from '../../hooks/useGames'
import { byAt, evState, loadDemoData, usersList } from '../../utils/admin'

export default function Dashboard() {
  useStore()
  const navigate = useNavigate()
  const games = useGames()
  const [msg, setMsg] = useState(null)
  const evs = AD.events(), regs = AD.regs(), U = usersList()
  const cnt = {}
  regs.forEach((r) => { cnt[r.eventId] = (cnt[r.eventId] || 0) + 1 })
  const full = evs.filter((e) => (cnt[e.id] || 0) >= e.slots).length
  const pend = regs.filter((r) => r.status === 'Pending')
  const up = evs.filter((e) => evState(e) !== 'done').sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))

  return (
    <div className="apage on">
      <h1 className="ph">Dashboard</h1>
      <p className="phs">A quick look at everything happening on Arena. <span className="mut" id="mode">{'○ Saved in this browser only'}</span></p>
      <Tiles id="stats" items={[['Tournaments', evs.length], ['Players joined', regs.length], ['Full tournaments', full], ['Pending approval', pend.length]]} />
      <Tiles id="stats2" className="stats st2" items={[['Registered users', U.length], ['Upcoming tournaments', up.length], ['Conducted tournaments', evs.length - up.length], ['Games', games.length]]} />
      <div className="grid3">
        <div className="card glass">
          <h2>Pending approvals</h2>
          {pend.length ? pend.slice(0, 6).map((r) => (
            <div className="dr" key={r.id}>
              <span><b>{r.user}</b><small className="mut"> {r.game} · {r.date} {r.time}</small></span>
              <span className="bt">
                <button className="btn sm" onClick={() => AD.approve(r.id)}>Approve</button>
                <button className="btn sm del" onClick={() => AD.delReg(r.id)}>Remove</button>
              </span>
            </div>
          )) : <div className="empty">No pending approvals.</div>}
        </div>
        <div className="card glass">
          <h2>Upcoming tournaments</h2>
          {up.length ? up.slice(0, 4).map((e) => (
            <div className="dr" key={e.id}>
              <span><b>{e.game}</b><small className="mut"> {e.date} {e.time} · {e.mode} · {cnt[e.id] || 0}/{e.slots}</small></span>
              <span className="bt"><button className="btn sm" onClick={() => navigate('/admin/tournaments', { state: { edit: e.id } })}>Edit</button></span>
            </div>
          )) : <div className="empty">No upcoming tournaments. Create one on the Tournaments page.</div>}
        </div>
        <div className="card glass">
          <h2>Recent joins</h2>
          {regs.length ? regs.slice().sort(byAt).slice(0, 6).map((r) => (
            <div className="dr" key={r.id}>
              <span><b>{r.user}</b><small className="mut"> joined {r.game} · {r.mode}</small></span>
              <span className="mut">{new Date(r.at).toLocaleDateString()}</span>
            </div>
          )) : <div className="empty">Nobody has joined yet.</div>}
        </div>
      </div>
      <div className="stack">
        <div className="card glass">
          <h2>Quick actions</h2>
          <div className="qa">
            <Link className="btn pri" to="/admin/tournaments">Create tournament</Link>
            <Link className="btn" to="/admin/games">Add game</Link>
            <Link className="btn" to="/admin/home">Edit home slides</Link>
            <button className="btn" id="demo" onClick={() => { loadDemoData(); setMsg({ ok: true, text: 'Demo data added.' }) }}>Load demo data</button>
          </div>
          <Msg m={msg} />
        </div>
      </div>
    </div>
  )
}
