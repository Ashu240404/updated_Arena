import { Fragment, useState } from 'react'
import { Tiles } from '../../components/admin/ui'
import { AD, useStore } from '../../data/store'
import { byAt, usersList } from '../../utils/admin'

export default function Users() {
  useStore()
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('new')
  const [open, setOpen] = useState({})
  const [fe, setFe] = useState('')
  const [fq, setFq] = useState('')
  const U = usersList(), now = Date.now()
  const needle = q.trim().toLowerCase()
  const L = U.filter((u) => !needle || (u.name + ' ' + u.user + ' ' + u.pid).toLowerCase().includes(needle))
  L.sort((a, b) => sort === 'act' ? b.n - a.n : sort === 'name' ? String(a.name).localeCompare(String(b.name)) : String(b.created || b.last).localeCompare(String(a.created || a.last)))

  const evs = AD.events()
  const fneedle = fq.trim().toLowerCase()
  const r = AD.regs().filter((x) => (!fe || x.eventId === fe) && (!fneedle || (x.user + ' ' + (x.gameId || '') + ' ' + (x.ign || '')).toLowerCase().includes(fneedle)))

  return (
    <div className="apage on">
      <h1 className="ph">Users</h1>
      <p className="phs">Monitor every registered user and their tournament activity.</p>
      <Tiles id="uStats" items={[
        ['Total users', U.length],
        ['Joined a tournament', U.filter((u) => u.n > 0).length],
        ['New this week', U.filter((u) => u.created && now - new Date(u.created) < 6048e5).length],
        ['Avg tournaments per user', U.length ? (U.reduce((s, u) => s + u.n, 0) / U.length).toFixed(1) : '0'],
      ]} />
      <div className="stack">
        <div className="card glass">
          <h2>All users</h2>
          <div className="tools">
            <input id="uq" placeholder="Search name, username or player ID" aria-label="Search users" value={q} onChange={(e) => setQ(e.target.value)} />
            <select id="us" aria-label="Sort users" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="new">Newest first</option><option value="act">Most active</option><option value="name">Name A to Z</option>
            </select>
          </div>
          <div className="tbl">
            <table>
              <thead><tr><th>User</th><th>Player ID</th><th>Member since</th><th>Tournaments</th><th>Status</th><th>Favourite game</th><th>Last activity</th><th></th></tr></thead>
              <tbody id="uRows">
                {L.length ? L.map((u) => {
                  const k = u.user.toLowerCase()
                  return (
                    <Fragment key={k}>
                      <tr>
                        <td><span className="uav">{u.pic ? <img src={u.pic} alt="" /> : String(u.name).charAt(0).toUpperCase()}</span><b>{u.name}</b><br /><small className="mut">@{u.user}</small></td>
                        <td>{u.pid || '—'}</td>
                        <td>{u.created ? new Date(u.created).toLocaleDateString() : '—'}</td>
                        <td>{u.n}</td>
                        <td><span className="st Approved">{u.ok} approved</span> {u.pend ? <span className="st Pending">{u.pend} pending</span> : null}</td>
                        <td>{u.fav || '—'}</td>
                        <td>{u.last ? new Date(u.last).toLocaleString() : '—'}</td>
                        <td><button className="btn sm" onClick={() => setOpen({ ...open, [k]: !open[k] })}>{open[k] ? 'Hide' : 'Details'}</button></td>
                      </tr>
                      {open[k] && (
                        <tr className="ud"><td colSpan={8}>
                          {u.rs.length ? u.rs.slice().sort(byAt).map((x) => <span className="uchip" key={x.id}>{x.game} · {x.mode} · {x.date} {x.time} · Slot #{x.slot} · {x.status}</span>) : <span className="mut">No tournaments joined yet.</span>}
                        </td></tr>
                      )}
                    </Fragment>
                  )
                }) : <tr><td colSpan={8} className="empty">No users yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card glass">
          <h2>Joined players (registrations)</h2>
          <div className="tools">
            <select id="fe" aria-label="Filter by tournament" value={fe} onChange={(e) => setFe(e.target.value)}>
              <option value="">All tournaments</option>
              {evs.map((e) => <option key={e.id} value={e.id}>{e.game} · {e.date} {e.time}</option>)}
            </select>
            <input id="fq" placeholder="Search player" aria-label="Search player" value={fq} onChange={(e) => setFq(e.target.value)} />
          </div>
          <div className="tbl">
            <table>
              <thead><tr><th>Player</th><th>Game ID</th><th>Game username</th><th>Game</th><th>Date &amp; time</th><th>Slot</th><th>Mode</th><th>Status</th><th>Joined</th><th></th></tr></thead>
              <tbody id="rows">
                {r.length ? r.slice().reverse().map((x) => (
                  <tr key={x.id}>
                    <td>{x.user}</td><td>{x.gameId || '—'}</td><td>{x.ign || '—'}</td><td>{x.game}</td><td>{x.date} {x.time}</td><td>#{x.slot}</td><td>{x.mode}</td>
                    <td><span className={'st ' + x.status}>{x.status}</span></td>
                    <td>{new Date(x.at).toLocaleString()}</td>
                    <td>{x.status === 'Pending' && <button className="btn sm" onClick={() => AD.approve(x.id)}>Approve</button>} <button className="btn sm del" onClick={() => AD.delReg(x.id)}>Remove</button></td>
                  </tr>
                )) : <tr><td colSpan={10} className="empty">No players have joined yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
