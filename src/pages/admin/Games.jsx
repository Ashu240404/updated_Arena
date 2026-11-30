import { useState } from 'react'
import { Msg, ThemeCards } from '../../components/admin/ui'
import { AD, useStore } from '../../data/store'
import { THEMES, themeIdx } from '../../data/games'
import { useGames } from '../../hooks/useGames'
import { colors, imageToDataUrl } from '../../utils/helpers'

const blank = () => ({ n: '', t: 'Battle Royale', d: '', th: 0 })

export default function AdminGames() {
  useStore()
  const games = useGames()
  const [f, setF] = useState(blank)
  const [cover, setCover] = useState('')
  const [edit, setEdit] = useState(null)
  const [msg, setMsg] = useState(null)
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }))
  const reset = () => { setEdit(null); setF(blank()); setCover('') }

  const startEdit = (g) => {
    setEdit(g.id)
    setF({ n: g.n, t: g.t || '', d: g.m || '', th: themeIdx(g.theme, g.c) })
    setCover('')
    setMsg(null)
    const c = document.getElementById('gcard')
    c && c.scrollIntoView && c.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const onFile = async (e) => {
    const file = e.target.files[0]
    if (file) setCover(await imageToDataUrl(file, { max: 640, limit: 140000 }))
  }
  const save = () => {
    const n = f.n.trim()
    if (n.length < 2 || n.length > 30) { setMsg({ text: 'Game name must be 2 to 30 characters.' }); return }
    const cur = edit ? games.find((g) => g.id === edit) : null
    if (!cur && games.some((g) => g.n.toLowerCase() === n.toLowerCase())) { setMsg({ text: 'That game already exists.' }); return }
    const T = THEMES[f.th]
    const base = { t: f.t.trim() || 'Game', c: T[1] + ',' + T[2], theme: T[0], m: f.d.trim() || 'Tournaments every week' }
    if (cur && cur.b) {
      const o = { id: cur.id, over: true, ...base }
      if (cover) o.src = cover
      AD.addGame(o)
    } else {
      AD.addGame({ id: cur ? cur.id : 'c_' + AD.uid(), n: cur ? cur.n : n, src: cover || (cur ? cur.src : ''), f: cur ? cur.f : '50% 40%', at: cur ? cur.at : new Date().toISOString(), ...base })
    }
    setMsg({ ok: true, text: cur ? 'Game updated.' : 'Game added. It now appears on the Games page.' })
    reset()
  }

  const T = THEMES[f.th]
  const name = f.n.trim() || 'Game name'
  return (
    <div className="apage on">
      <h1 className="ph">Games</h1>
      <p className="phs">Add new games, change their theme colour and cover, or remove them.</p>
      <div className="wrap">
        <div className="col">
          <div className="card glass" id="gcard">
            <h2 id="gt2">{edit ? 'Edit game' : 'Add game'}</h2>
            <label htmlFor="ngn">Game name</label>
            <input id="ngn" maxLength={30} placeholder="e.g. Valorant" disabled={!!edit} value={f.n} onChange={(e) => set('n', e.target.value)} />
            <div className="two">
              <div><label htmlFor="ngt">Genre</label><input id="ngt" maxLength={24} value={f.t} onChange={(e) => set('t', e.target.value)} /></div>
              <div><label htmlFor="ngd">Details line</label><input id="ngd" maxLength={60} placeholder="Squad of 4 · Prize ₹10,000" value={f.d} onChange={(e) => set('d', e.target.value)} /></div>
            </div>
            <label>Theme colour</label>
            <ThemeCards id="gchips" value={f.th} onChange={(i) => set('th', i)} />
            <label htmlFor="ngf">Cover image</label>
            <input id="ngf" type="file" accept="image/*" onChange={onFile} />
            {cover && <img id="ngp" alt="" src={cover} style={{ display: 'block', width: '100%', maxHeight: 160, objectFit: 'cover', borderRadius: 14, marginTop: 10 }} />}
            <div className="gpv" id="gpv" style={{ '--c1': T[1], '--c2': T[2] }}>
              <div className="im">{cover ? <img alt="" src={cover} /> : name.slice(0, 2).toUpperCase()}</div>
              <div><small>PREVIEW · {T[0]}</small><b>{name}</b><span>{f.t.trim() || 'Genre'}</span></div>
            </div>
            <Msg m={msg} />
            <button className="btn pri" id="ngadd" style={{ width: '100%', marginTop: 10 }} onClick={save}>{edit ? 'Save changes' : 'Add game'}</button>
            {edit && <button className="btn" id="ngc" style={{ width: '100%', marginTop: 10 }} onClick={reset}>Cancel edit</button>}
          </div>
        </div>
        <div className="col">
          <div className="card glass">
            <h2>Games</h2>
            <div className="gl" id="gams">
              {games.length ? games.map((g) => {
                const [a, b] = colors(g)
                return (
                  <div className="gm" key={g.id} style={{ '--a': a, '--b': b }}>
                    <div className="im">{g.src ? <img src={g.src} alt="" /> : g.n.slice(0, 2).toUpperCase()}</div>
                    <div className="in">
                      <b>{g.n}</b>
                      <span className="mut" style={{ margin: 0 }}>{g.t || ''}{g.theme ? ' · ' + g.theme : ''}</span>
                      <div className="bt">
                        <button className="btn sm" onClick={() => startEdit(g)}>Edit</button>
                        <button className="btn sm del" onClick={() => AD.delGame(g.id, !!g.b)}>Delete</button>
                      </div>
                    </div>
                  </div>
                )
              }) : <div className="empty">No games. Add one on the left.</div>}
            </div>
            <button className="btn sm" id="grest" style={{ marginTop: 14 }} onClick={() => AD.restoreGames()}>Restore deleted games</button>
          </div>
        </div>
      </div>
    </div>
  )
}
