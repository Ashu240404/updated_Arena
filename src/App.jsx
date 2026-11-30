import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import FloatingBackground from './components/FloatingBackground'
import { GoldDefs } from './components/GoldenA'
import GameDetail from './components/GameDetail'
import Intro from './components/Intro'
import Navbar from './components/Navbar'
import ProfileGate from './components/ProfileGate'
import ProfileModal from './components/ProfileModal'
import Home from './pages/Home'
import Games from './pages/Games'
import Rankings from './pages/Rankings'
import About from './pages/About'
import Profile from './pages/Profile'
import Login from './pages/Login'
import AdminLayout from './pages/admin/AdminLayout'

/** Mirrors the route onto <body> (class "home"/"adm", data-page) because the stylesheet keys off it. */
function BodyState() {
  const { pathname } = useLocation()
  useEffect(() => {
    const page = pathname.startsWith('/admin') ? 'admin' : pathname.replace('/', '') || 'home'
    document.body.dataset.page = page
    document.body.classList.toggle('home', page === 'home')
    document.body.classList.toggle('adm', page === 'admin')
    scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <GoldDefs />
      <Intro />
      <BodyState />
      <FloatingBackground />
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/games" element={<Games />} />
        <Route path="/rankings" element={<Rankings />} />
        <Route path="/about" element={<About />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/mygames" element={<Navigate to="/profile" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin/*" element={<AdminLayout />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <GameDetail />
      <ProfileModal />
      <ProfileGate />
    </>
  )
}
