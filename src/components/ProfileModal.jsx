import { useEffect, useState } from 'react'
import { AD } from '../data/store'
import { PTHEMES } from '../data/games'
import { useAuth } from '../context/AuthContext'
import { useUI } from '../context/UIContext'
import { useGames } from '../hooks/useGames'
import { useMyProfile } from '../hooks/useMyProfile'
import { imageToDataUrl } from '../utils/helpers'
import { newProfile, themeStyle } from '../utils/profile'

/** Pop-up used twice: "Welcome" (add a photo or skip) right after the first login, and "Edit profile". */
export default function ProfileModal() {
  const { user } = useAuth()
  const { pm, closePM, accPreview, setAccPreview } = useUI()
  const games = useGames()
  const p = useMyProfile()
  const [pic, setPic] = useState('')
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [acc, setAcc] = useState(0)
  const [fav, setFav] = useState([])
  const [msg, setMsg] = useState('')
  const welcome = pm.mode === 'welcome'

  // load the form each time the pop-up opens
  useEffect(() => {
    if (!pm.open || !p) return
    setPic(p.pic || ''); setName(p.name || user); setBio(p.bio || '')
    setAcc(p.accent || 0); setFav((p.fav || []).slice()); setMsg('')
    setAccPreview(p.accent || 0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pm.open, pm.mode])

  const close = () => {
    closePM()
    setAccPreview(null)
    if (p && !p.seen) AD.saveProfile({ ...p, seen: true })
  }
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape' && pm.open) close() }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  })

  const pickAcc = (i) => { setAcc(i); setAccPreview(i) }
  const toggleFav = (id) => {
    if (fav.includes(id)) { setFav(fav.filter((x) => x !== id)); setMsg(''); return }
    if (fav.length >= 3) { setMsg('Pick up to 3 favourite games.'); return }
    setFav([...fav, id]); setMsg('')
  }
  const upload = async (e) => {
    const f = e.target.files[0]
    if (f) setPic(await imageToDataUrl(f, { square: 256, limit: 60000 }))
    e.target.value = ''
  }
  const savePic = () => {
    if (!p) return
    AD.saveProfile({ ...p, pic, seen: true })
    closePM(); setAccPreview(null)
  }
  const save = () => {
    const n = name.trim()
    if (n.length < 2 || n.length > 24) { setMsg('Display name must be 2 to 24 characters.'); return }
    AD.saveProfile({ ...(p || newProfile(user)), name: n, bio: bio.trim(), accent: acc, fav: fav.slice(), pic, seen: true })
    closePM(); setAccPreview(null)
  }

  const avatar = pic ? <img src={pic} alt="" /> : (((p && p.name) || user || '?').charAt(0).toUpperCase())
  const photo = (
    <div className="pm-pic">
      <div className="pf-avw pm-avw"><div className="pf-av" id="pmAv">{avatar}</div></div>
      <div className="pm-pb">
        <label className="btn pri pm-up">Upload photo<input id="pmFile" type="file" accept="image/*" hidden onChange={upload} /></label>
        <button className="btn" id="pmRm" type="button" onClick={() => setPic('')}>Remove photo</button>
        <small>Square photos look best. Optional.</small>
      </div>
    </div>
  )

  return (
    <div className={'pfm' + (pm.open ? ' open' : '')} id="pfModal" aria-hidden={!pm.open} style={themeStyle(accPreview ?? 0)}
      onClick={(e) => { if (e.target === e.currentTarget) close() }}>
      <div className="pfm-box" role="dialog" aria-modal="true" aria-labelledby="pfmT">
        <button className="pfm-x" id="pfmX" aria-label="Close" onClick={close}>&#10005;</button>
        <div id="pfmBody">
          {p && welcome && (
            <>
              <h2 id="pfmT">Welcome to Arena, {p.name || user}!</h2>
              <p className="pm-sub">Add a profile picture so other players recognise you. You can skip this now and add one later from Edit profile.</p>
              {photo}
              <div className="pm-bt">
                <button className="btn pri" id="pmSavePic" type="button" onClick={savePic}>Save photo</button>
                <button className="btn" id="pmSkip" type="button" onClick={close}>Skip for now</button>
              </div>
            </>
          )}
          {p && !welcome && (
            <>
              <h2 id="pfmT">Edit profile</h2>
              {photo}
              <label htmlFor="pmName">Display name</label>
              <input id="pmName" maxLength={24} value={name} onChange={(e) => setName(e.target.value)} />
              <label htmlFor="pmBio">Bio</label>
              <textarea id="pmBio" maxLength={140} rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
              <label>Profile page theme colour</label>
              <div className="pm-th">
                {PTHEMES.map((t, i) => (
                  <button key={t[0]} type="button" className={'pm-tc' + (i === acc ? ' on' : '')} style={{ '--c1': t[1], '--c2': t[2] }} onClick={() => pickAcc(i)}>
                    <i /><b>{t[0]}</b>
                  </button>
                ))}
              </div>
              <label>Favourite games (up to 3)</label>
              <div className="pf-chs">
                {games.map((g) => (
                  <button key={g.id} type="button" className={'pf-chip' + (fav.includes(g.id) ? ' on' : '')} onClick={() => toggleFav(g.id)}>{g.n}</button>
                ))}
              </div>
              <div className="pf-msg" id="pmMsg">{msg}</div>
              <div className="pm-bt">
                <button className="btn pri" id="pmSave" type="button" onClick={save}>Save changes</button>
                <button className="btn" id="pmCancel" type="button" onClick={close}>Cancel</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
