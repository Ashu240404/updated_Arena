import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Msg, ThemeCards } from '../../components/admin/ui'
import { AD, useStore } from '../../data/store'
import { THEMES, themeIdx } from '../../data/games'
import { useGames } from '../../hooks/useGames'
import { hexA } from '../../utils/helpers'

const blank = () => ({ g: '', th: 0, d: new Date().toISOString().slice(0, 10), t: '18:00', m: 'Solo', s: 50, auto: true })

export default function Tournaments() {
  useStore()
  const games = useGames()
  const { state } = useLocation()
  const [f, setF] = useState(blank)
  const [edit, setEdit] = useState(null)
  const [msg, setMsg] = useState(null)
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }))
  const evs = AD.events(), regs = AD.regs()
  const cnt = {}
  regs.forEach((r) => { cnt[r.eventId] = (cnt[r.eventId] || 0) + 1 })

  const startEdit = (id) => {
    const ev = AD.events().find((x) => x.id === id)
    if (!ev) return
    setEdit(id)
    setF({ g: ev.game, th: themeIdx(ev.theme, ev.color), d: ev.date, t: ev.time, m: ev.mode, s: ev.slots, auto: !!ev.auto })
    setMsg(null)
    const c = document.getElementById('tcard')
    c && c.scrollIntoView && c.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  useEffect(() => { if (state && state.edit) startEdit(state.edit) }, [state]) // eslint-disable-line react-hooks/exhaustive-deps
  const reset = () => { setEdit(null); setF(blank()) }

  const save = () => {
    const g = f.g.trim(), s = parseInt(f.s, 10)
    if (!g || !f.d || !f.t) { setMsg({ text: 'Fill game, date and time.' }); return }
    if (!(s >= 1 && s <= 1000)) { setMsg({ text: 'Slots must be between 1 and 1000.' }); return }
    const old = edit ? evs.find((e) => e.id === edit) : null
    const joined = old ? regs.filter((r) => r.eventId === old.id).length : 0
    if (old && s < joined) { setMsg({ text: `This tournament already has ${joined} players. Slots cannot be lower.` }); return }
    const T = THEMES[f.th]
    const ev = { id: old ? old.id : AD.uid(), game: g, theme: T[0], color: T[1], date: f.d, time: f.t, mode: f.m, slots: s, auto: f.auto }
    AD.addEvent(ev)
    if (old) regs.filter((r) => r.eventId === old.id).forEach((r) => AD.addReg({ ...r, game: g, date: ev.date, time: ev.time, mode: ev.mode }))
    setMsg({ ok: true, text: old ? 'Tournament updated.' : 'Tournament created.' })
    if (old) reset()
  }

  const T = THEMES[f.th]
  return (
    <div className="apage on">
      <h1 className="ph">Tournaments</h1>
      <p className="phs">Create, edit and delete tournaments.</p>
      <div className="wrap">
        <div className="col">
          <div className="card glass" id="tcard">
            <h2 id="tt">{edit ? 'Edit tournament' : 'Create tournament'}</h2>
            <label htmlFor="g">Game</label>
            <input id="g" list="gl" placeholder="Choose or type a game" value={f.g} onChange={(e) => set('g', e.target.value)} />
            <datalist id="gl">{games.map((g) => <option key={g.id} value={g.n} />)}</datalist>
            <label>Theme</label>
            <ThemeCards id="chips" value={f.th} onChange={(i) => set('th', i)} />
            <div className="two">
              <div><label htmlFor="d">Date</label><input id="d" type="date" value={f.d} onChange={(e) => set('d', e.target.value)} /></div>
              <div><label htmlFor="t">Time</label><input id="t" type="time" value={f.t} onChange={(e) => set('t', e.target.value)} /></div>
            </div>
            <div className="two">
              <div>
                <label htmlFor="m">Mode</label>
                <select id="m" value={f.m} onChange={(e) => set('m', e.target.value)}><option value="Solo">Solo</option><option value="Duo">Duo</option><option value="Squad">Squad</option></select>
              </div>
              <div><label htmlFor="s">Slots</label><input id="s" type="number" min="1" max="1000" value={f.s} onChange={(e) => set('s', e.target.value)} /></div>
            </div>
            <label className="chk"><input type="checkbox" id="au2" checked={f.auto} onChange={(e) => set('auto', e.target.checked)} /> Auto-approve every player who joins</label>
            <div className="pv" id="pv" style={{ '--c1': T[1], '--c2': T[2] }}>
              <small>PREVIEW · {T[0]}</small>
              <b>{f.g.trim() || 'Choose a game'}</b>
              <div>{f.d || 'date'} · {f.t || 'time'} · {f.m}</div>
              <div>{parseInt(f.s, 10) || 0} slots · {f.auto ? 'Auto-approve' : 'Manual approve'}</div>
            </div>
            <Msg m={msg} />
            <button className="btn pri" id="mk" style={{ width: '100%', marginTop: 10 }} onClick={save}>{edit ? 'Save changes' : 'Create tournament'}</button>
            {edit && <button className="btn" id="mkc" style={{ width: '100%', marginTop: 10 }} onClick={reset}>Cancel edit</button>}
          </div>
        </div>
        <div className="col">
          <div className="card glass">
            <h2>All tournaments</h2>
            <div className="evs" id="evs">
              {evs.length ? evs.slice().reverse().map((e) => {
                const n = cnt[e.id] || 0, full = n >= e.slots, TT = THEMES[themeIdx(e.theme, e.color)]
                return (
                  <div className="ev glass" key={e.id} style={{ '--tc': e.color, background: `linear-gradient(135deg,${hexA(TT[1], 0.3)},rgba(8,8,23,.72))` }}>
                    <div className="evh"><b>{e.game}</b><span className="tag">{e.mode}</span><span className={'tag ' + (full ? 'full' : 'open')}>{full ? 'Full' : 'Open'}</span></div>
                    <div className="mut">{e.theme} · {e.date} {e.time} · {e.auto ? 'Auto-approve' : 'Manual approve'}</div>
                    <div className="meter"><i style={{ width: Math.min(100, (n / e.slots) * 100) + '%' }} /></div>
                    <div className="row">
                      <span>{n} / {e.slots} slots filled</span>
                      <span className="bt">
                        <button className="btn sm" onClick={() => startEdit(e.id)}>Edit</button>
                        <button className="btn sm del" onClick={() => AD.delEvent(e.id)}>Delete</button>
                      </span>
                    </div>
                  </div>
                )
              }) : <div className="empty">No tournaments yet. Create one on the left.</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
