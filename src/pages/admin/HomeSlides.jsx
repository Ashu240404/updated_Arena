import { useState } from 'react'
import { Msg } from '../../components/admin/ui'
import { AD, useStore } from '../../data/store'
import { useGames } from '../../hooks/useGames'
import { imageToDataUrl } from '../../utils/helpers'

const SLT = { rankers: 'Top rankers', events: 'Upcoming events', news: 'News list', spot: 'Game spotlight', custom: 'Custom slide' }
const LINKS = [['#games', 'Games'], ['#rankings', 'Rankings'], ['#about', 'About'], ['#profile', 'Profile']]
const emptySlide = (type) => ({ id: 'sl_' + AD.uid(), type, title: type === 'custom' ? 'New slide' : SLT[type], sub: '', game: '', count: 4, text: '', img: '', btn: '', link: '#games' })

/** Edit the home highlights slider: any number of slides, order, visibility, content and autoplay. */
export default function HomeSlides() {
  useStore()
  const games = useGames()
  const list = AD.slideList(true)
  const cfg = AD.cfg()
  const [sp, setSp] = useState(null)
  const [au, setAu] = useState(null)
  const [addT, setAddT] = useState('custom')
  const [ed, setEd] = useState(null) // slide being edited
  const [isNew, setIsNew] = useState(false)
  const [msg, setMsg] = useState(null)
  const [seMsg, setSeMsg] = useState(null)
  const setE = (k, v) => setEd((x) => ({ ...x, [k]: v }))

  const save = (l, text) => { AD.saveSlides(l); setMsg({ ok: true, text: text || 'Saved.' }) }
  const open = (s, n) => { setEd({ ...s }); setIsNew(n); setSeMsg(null); setTimeout(() => { const c = document.getElementById('sedit'); c && c.scrollIntoView && c.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, 0) }
  const act = (a, i) => {
    const L = list.map((x) => ({ ...x }))
    if (a === 'up' && i > 0) { [L[i], L[i - 1]] = [L[i - 1], L[i]]; save(L, 'Order updated.') }
    else if (a === 'dn' && i < L.length - 1) { [L[i], L[i + 1]] = [L[i + 1], L[i]]; save(L, 'Order updated.') }
    else if (a === 'tg') { L[i].on = L[i].on === false; save(L, L[i].on ? 'Slide shown.' : 'Slide hidden.') }
    else if (a === 'rm') { L.splice(i, 1); save(L, 'Slide deleted.') }
    else if (a === 'ed') open(L[i], false)
  }
  const saveSlide = () => {
    const t = ed.title.trim()
    if (!t) { setSeMsg({ text: 'Give the slide a title.' }); return }
    const s = { ...ed, title: t, sub: (ed.sub || '').trim(), btn: (ed.btn || '').trim(), count: Math.max(1, Math.min(10, parseInt(ed.count, 10) || 4)), on: true }
    const L = list.map((x) => ({ ...x }))
    const i = L.findIndex((x) => x.id === s.id)
    if (i > -1) { s.on = L[i].on !== false; L[i] = s } else L.push(s)
    save(L, isNew ? 'Slide added.' : 'Slide updated.')
    setEd(null)
  }
  const onImg = async (e) => { const f = e.target.files[0]; if (f) setE('img', await imageToDataUrl(f, { max: 800, limit: 140000 })) }
  const saveCfg = () => {
    const v = Math.max(3, Math.min(30, parseInt(sp ?? cfg.speed, 10) || 6))
    AD.slideCfgOnly({ speed: v, auto: au ?? cfg.auto })
    setMsg({ ok: true, text: 'Slider settings saved.' })
  }
  const show = (g) => ed && g.split(' ').includes(ed.type)

  return (
    <div className="apage on">
      <h1 className="ph">Homepage</h1>
      <p className="phs">Edit the highlights slider shown on the home page.</p>
      <div className="wrap">
        <div className="col">
          {ed && (
            <div className="card glass" id="sedit">
              <h2 id="seT">{isNew ? 'New slide' : 'Edit slide'}</h2>
              <label htmlFor="seType">Slide type</label>
              <select id="seType" value={ed.type} onChange={(e) => setE('type', e.target.value)}>
                <option value="rankers">Top rankers</option><option value="events">Upcoming events (big cover)</option><option value="news">News list</option><option value="spot">Game spotlight</option><option value="custom">Custom slide</option>
              </select>
              <label htmlFor="seTitle">Title</label><input id="seTitle" maxLength={60} value={ed.title} onChange={(e) => setE('title', e.target.value)} />
              <label htmlFor="seSub">Subtitle</label><input id="seSub" maxLength={120} value={ed.sub} onChange={(e) => setE('sub', e.target.value)} />
              {show('rankers') && (
                <div><label htmlFor="seGame">Game</label>
                  <select id="seGame" value={ed.game} onChange={(e) => setE('game', e.target.value)}>
                    <option value="">All games (champion of each game)</option>
                    {games.map((g) => <option key={g.id} value={g.n}>{g.n}</option>)}
                  </select>
                </div>
              )}
              {show('rankers events spot') && <div><label htmlFor="seCount">How many</label><input id="seCount" type="number" min="1" max="10" value={ed.count} onChange={(e) => setE('count', e.target.value)} /></div>}
              {show('news custom') && <div><label htmlFor="seText">Text (one line per item or paragraph)</label><textarea id="seText" rows={5} value={ed.text} onChange={(e) => setE('text', e.target.value)} /></div>}
              {show('custom') && (
                <div>
                  <label htmlFor="seImg">Picture</label>
                  <input id="seImg" type="file" accept="image/*" onChange={onImg} />
                  {ed.img && <img id="seImgP" alt="" src={ed.img} style={{ display: 'block', width: '100%', maxHeight: 150, objectFit: 'cover', borderRadius: 14, marginTop: 10 }} />}
                  <div className="two">
                    <div><label htmlFor="seBtn">Button text (optional)</label><input id="seBtn" maxLength={24} value={ed.btn} onChange={(e) => setE('btn', e.target.value)} /></div>
                    <div><label htmlFor="seLink">Button goes to</label>
                      <select id="seLink" value={ed.link} onChange={(e) => setE('link', e.target.value)}>{LINKS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                    </div>
                  </div>
                </div>
              )}
              <Msg m={seMsg} />
              <button className="btn pri" id="seSave" style={{ width: '100%', marginTop: 10 }} onClick={saveSlide}>Save slide</button>
              <button className="btn" id="seCancel" style={{ width: '100%', marginTop: 10 }} onClick={() => setEd(null)}>Cancel</button>
            </div>
          )}
        </div>
        <div className="col">
          <div className="card glass" id="slcard">
            <h2>Home highlights slider</h2>
            <p className="mut" style={{ margin: '0 0 12px' }}>Edit every slide of "What is happening on Arena": the number of slides, their order, titles, text, pictures and what data they show.</p>
            <div className="two">
              <div><label htmlFor="slSp">Autoplay seconds</label><input id="slSp" type="number" min="3" max="30" value={sp ?? cfg.speed} onChange={(e) => setSp(e.target.value)} /></div>
              <div><label className="chk" style={{ marginTop: 30 }}><input type="checkbox" id="slAu" checked={au ?? cfg.auto} onChange={(e) => setAu(e.target.checked)} /> Autoplay</label></div>
            </div>
            <button className="btn sm" id="slCfg" style={{ margin: '8px 0 14px' }} onClick={saveCfg}>Save slider settings</button>
            <div id="slList" className="sll">
              {list.length ? list.map((s, i) => (
                <div className={'slr' + (s.on === false ? ' off' : '')} key={s.id}>
                  <span>{i + 1}.</span>
                  <b>{s.title || '(no title)'}<br /><small>{SLT[s.type]}{s.on === false ? ' · hidden' : ''}</small></b>
                  <button className="btn sm" disabled={!i} onClick={() => act('up', i)}>{'▲'}</button>
                  <button className="btn sm" disabled={i >= list.length - 1} onClick={() => act('dn', i)}>{'▼'}</button>
                  <button className="btn sm" onClick={() => act('tg', i)}>{s.on === false ? 'Show' : 'Hide'}</button>
                  <button className="btn sm" onClick={() => act('ed', i)}>Edit</button>
                  <button className="btn sm del" onClick={() => act('rm', i)}>Delete</button>
                </div>
              )) : <div className="empty">No slides. The site shows an empty slider until you add one.</div>}
            </div>
            <div className="tools" style={{ marginTop: 14 }}>
              <select id="slAddT" aria-label="Type of slide to add" value={addT} onChange={(e) => setAddT(e.target.value)}>
                <option value="custom">Custom slide</option><option value="rankers">Top rankers</option><option value="events">Upcoming events (big cover)</option><option value="news">News list</option><option value="spot">Game spotlight</option>
              </select>
              <button className="btn sm" id="slAdd" onClick={() => open(emptySlide(addT), true)}>+ Add slide</button>
              <button className="btn sm del" id="slReset" onClick={() => { AD.resetSlides(); setMsg({ ok: true, text: 'Slides reset to the default four.' }) }}>Reset to default slides</button>
            </div>
            <Msg m={msg} />
          </div>
        </div>
      </div>
    </div>
  )
}
