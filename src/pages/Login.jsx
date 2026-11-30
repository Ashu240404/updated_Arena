import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import GoldenA from '../components/GoldenA'
import View from '../components/View'
import '../styles/login.css'

const I = {
  user: 'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2c-4.4 0-8 2.2-8 5v1h16v-1c0-2.8-3.6-5-8-5Z',
  lock: 'M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2Zm-7-2a2 2 0 0 1 4 0v2h-4V7Z',
  pad: 'M7.5 7h9A5.5 5.5 0 0 1 22 12.5v2A3.5 3.5 0 0 1 18 18c-1.2 0-2.2-.6-2.8-1.5L14.5 15h-5l-.7 1.5C8.2 17.4 7.2 18 6 18a3.5 3.5 0 0 1-4-3.5v-2A5.5 5.5 0 0 1 7.5 7Zm.5 3H7v1H6v1h1v1h1v-1h1v-1H8v-1Zm8.5.2a.9.9 0 1 0 0 1.8.9.9 0 0 0 0-1.8Zm2 2a.9.9 0 1 0 0 1.8.9.9 0 0 0 0-1.8Z',
  shield: 'M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Zm-1.2 14-3.3-3.3 1.4-1.4 1.9 1.9 4.4-4.4 1.4 1.4-5.8 5.8Z',
  eye: 'M12 5C7 5 2.7 8.1 1 12c1.7 3.9 6 7 11 7s9.3-3.1 11-7c-1.7-3.9-6-7-11-7Zm0 11.5a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9Zm0-7a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z',
  eyeOff: 'M2.1 3.5 3.5 2.1l18.4 18.4-1.4 1.4-3.2-3.2A11.3 11.3 0 0 1 12 19C7 19 2.7 15.9 1 12a12.7 12.7 0 0 1 4.2-5.1L2.1 3.5ZM12 5c5 0 9.3 3.1 11 7a12.6 12.6 0 0 1-2.9 4.1L17.6 13.6A5.5 5.5 0 0 0 10.4 6.4L8.6 4.6C9.7 4.2 10.8 4 12 5Z',
  arrow: 'M13 5l7 7-7 7-1.4-1.4L16.2 13H4v-2h12.2l-4.6-4.6L13 5Z',
  back: 'M11 5l-7 7 7 7 1.4-1.4L7.8 13H20v-2H7.8l4.6-4.6L11 5Z',
}
const Ic = ({ n, size = 20 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true"><path d={I[n]} /></svg>
)

const ROLES = {
  user: { name: 'Player', icon: 'pad', blurb: 'Join tournaments, build your profile and climb the rankings.', title: 'Player login', sub: 'Welcome back, gamer. Enter your details to jump in.', btn: 'Enter the Arena', hint: 'New here? Pick any username and password, your profile is created on first login.' },
  admin: { name: 'Admin', icon: 'shield', blurb: 'Create tournaments, approve players and manage games.', title: 'Admin login', sub: 'Authorised organisers only. Sign in to open the control panel.', btn: 'Open admin panel', hint: 'Admin access is protected. Contact the organiser if you need credentials.' },
}

export default function Login() {
  const { login, adminLogin, admin } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const first = params.get('role') === 'admin' ? 'admin' : params.get('role') === 'user' ? 'user' : null
  const [role, setRole] = useState(first)
  const [u, setU] = useState('')
  const [p, setP] = useState('')
  const [show, setShow] = useState(false)
  const [err, setErr] = useState('')
  const [shake, setShake] = useState(0)
  const [busy, setBusy] = useState(false)
  const uRef = useRef(null)

  useEffect(() => { if (role) uRef.current?.focus() }, [role])
  useEffect(() => { if (role === 'admin' && admin) navigate('/admin', { replace: true }) }, [role, admin, navigate])

  const pick = (r) => { setRole(r); setErr(''); setU(''); setP(''); setShow(false) }
  const fail = (m) => { setErr(m); setShake((s) => s + 1); setBusy(false) }

  const submit = (e) => {
    e.preventDefault()
    const name = u.trim()
    if (!name || !p) return fail('Enter your username and password.')
    if (role === 'user') {
      if (name.length < 3) return fail('Username must be at least 3 characters.')
      if (p.length < 4) return fail('Password must be at least 4 characters.')
      setBusy(true)
      login(name)
      navigate('/')
      return
    }
    setBusy(true)
    setTimeout(() => {
      if (adminLogin(name, p)) navigate('/admin')
      else fail('Wrong admin username or password.')
    }, 350)
  }

  const R = role && ROLES[role]
  return (
    <View id="v-login" className="lg-view">
      <div className="lg-shell" data-role={role || 'none'}>
        <aside className="lg-brand">
          <i className="lg-orb o1" /><i className="lg-orb o2" />
          <span className="lg-sym s1">△</span><span className="lg-sym s2">○</span><span className="lg-sym s3">✕</span><span className="lg-sym s4">□</span>
          <GoldenA className="m" />
          <h1>Welcome to the <b>Arena</b></h1>
          <p>Compete in tournaments, track your rank and become a legend.</p>
          <ul>
            <li><span><Ic n="pad" size={18} /></span>Join live tournaments</li>
            <li><span><Ic n="user" size={18} /></span>Build your player profile</li>
            <li><span><Ic n="shield" size={18} /></span>Admins run every event</li>
          </ul>
        </aside>

        <div className="lg-panel">
          {!role ? (
            <div className="lg-step" key="choose">
              <p className="lg-eyebrow">Step 1 of 2</p>
              <h2>Who is logging in?</h2>
              <p className="lg-sub">Choose your role to continue.</p>
              <div className="lg-roles">
                {Object.entries(ROLES).map(([k, r]) => (
                  <button type="button" key={k} className={'lg-role ' + k} onClick={() => pick(k)}>
                    <span className="lg-ri"><Ic n={r.icon} size={30} /></span>
                    <strong>{r.name}</strong>
                    <em>{r.blurb}</em>
                    <span className="lg-go">Continue <Ic n="arrow" size={16} /></span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="lg-step" key={role}>
              <button type="button" className="lg-back" onClick={() => { setRole(null); setErr('') }}><Ic n="back" size={16} /> Change role</button>
              <div className="lg-tabs" role="tablist" aria-label="Login role" data-on={role}>
                <i />
                {Object.entries(ROLES).map(([k, r]) => (
                  <button type="button" role="tab" aria-selected={role === k} key={k} className={role === k ? 'on' : ''} onClick={() => pick(k)}>
                    <Ic n={r.icon} size={16} /> {r.name}
                  </button>
                ))}
              </div>
              <h2>{R.title}</h2>
              <p className="lg-sub">{R.sub}</p>
              <form key={shake} className={'lg-form' + (err ? ' bad' : '')} onSubmit={submit} noValidate>
                <label htmlFor="lg-u">Username</label>
                <div className="lg-field">
                  <span className="lg-fi"><Ic n="user" /></span>
                  <input id="lg-u" ref={uRef} autoComplete="username" placeholder={role === 'admin' ? 'Admin username' : 'Your gamer tag'} value={u} onChange={(e) => { setU(e.target.value); setErr('') }} />
                </div>
                <label htmlFor="lg-p">Password</label>
                <div className="lg-field">
                  <span className="lg-fi"><Ic n="lock" /></span>
                  <input id="lg-p" type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter password" value={p} onChange={(e) => { setP(e.target.value); setErr('') }} />
                  <button type="button" className="lg-eye" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow((s) => !s)}><Ic n={show ? 'eyeOff' : 'eye'} /></button>
                </div>
                <div className="lg-err" role="alert" aria-live="polite">{err}</div>
                <button className="lg-submit" type="submit" disabled={busy}>{busy ? 'Signing in…' : R.btn} <Ic n="arrow" size={18} /></button>
                <p className="lg-hint">{R.hint}</p>
              </form>
            </div>
          )}
        </div>
      </div>
    </View>
  )
}
