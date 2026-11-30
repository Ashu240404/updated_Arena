import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LogoMark } from './GoldenA'

export const ADMIN_PAGES = [
  ['/admin', 'Dashboard'],
  ['/admin/tournaments', 'Tournaments'],
  ['/admin/games', 'Games'],
  ['/admin/users', 'Users'],
  ['/admin/history', 'History'],
  ['/admin/home', 'Homepage'],
]
const SITE_PAGES = [['/games', 'Games'], ['/rankings', 'Rankings'], ['/about', 'About']]

export default function Navbar() {
  const { user, admin, logout, adminLogout } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const cta = useRef(null)
  const adm = pathname.startsWith('/admin')
  const items = adm ? ADMIN_PAGES : SITE_PAGES.concat(admin ? [['/admin', 'Admin']] : [])

  useEffect(() => {
    const h = (e) => { if (cta.current && !cta.current.contains(e.target)) setOpen(false) }
    document.addEventListener('click', h)
    return () => document.removeEventListener('click', h)
  }, [])
  useEffect(() => setOpen(false), [pathname])

  const doLogout = () => { logout(); setOpen(false); navigate('/') }

  return (
    <nav>
      <Link className="logo" to="/" aria-label="Arena home">
        <LogoMark />
        <span>RENA</span>
      </Link>
      <ul className="links">
        {items.map(([to, label]) => (
          <li key={to}>
            <NavLink to={to} end={to === '/admin'} className={({ isActive }) => (isActive && !(to === '/admin' && !adm) ? 'on' : '')}>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
      <div className="cta" ref={cta}>
        {!adm && (
          <button className={'btn' + (pathname === '/profile' ? ' on' : '')} id="authBtn" onClick={() => navigate(user ? '/profile' : '/login')}>
            {user ? user : 'Login ↗'}
          </button>
        )}
        {!adm && user && (
          <button className="btn" id="menuBtn" style={{ display: 'inline-flex' }} aria-label="Account menu" onClick={(e) => { e.stopPropagation(); setOpen((o) => !o) }}>
            ▾
          </button>
        )}
        <div className={'menu' + (open ? ' open' : '')} id="menu">
          <Link to="/profile" className="mi">My Profile</Link>
          <button onClick={doLogout}>Logout</button>
        </div>
        {adm && admin && (
          <span id="admBtns" style={{ display: 'flex' }}>
            <button className="btn" onClick={() => navigate('/')}>View website</button>
            <button className="btn" onClick={() => { adminLogout(); navigate('/') }}>Logout</button>
          </span>
        )}
      </div>
    </nav>
  )
}
