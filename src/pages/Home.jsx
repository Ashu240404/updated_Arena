import { useCallback, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import ControllerCanvas from '../components/home/ControllerCanvas'
import OrbitSection from '../components/home/OrbitSection'
import Highlights from '../components/home/Highlights'
import Ticker from '../components/home/Ticker'
import CountUp from '../components/CountUp'
import { LogoMark } from '../components/GoldenA'
import { useUI } from '../context/UIContext'
import { useReveal } from '../hooks/useReveal'

const HERO_STATS = [
  ['PLAYERS', 'players', 'registered on Arena', '9%', '0s'],
  ['GAMES', 'games', 'ready to play', '23%', '-5.5s'],
  ['TOURNAMENTS', 'tournaments', 'hosted so far', '77%', '-2.75s'],
  ['SLOTS BOOKED', 'joins', 'players in action', '91%', '-8.25s'],
]
const NUMS = [['◉', 'players', 'Players registered'], ['⚔', 'tournaments', 'Tournaments hosted'], ['❦', 'games', 'Games on Arena'], ['✦', 'joins', 'Slots booked']]
const STEPS = [
  ['Log in', 'Your player profile is created automatically with your username.'],
  ['Pick a game', 'Browse the games, open one and check its tournaments.'],
  ['Book a slot', 'Enter your Game ID and game username. Slots are approved instantly.'],
  ['Play and rank up', 'Earn XP, unlock badges and climb the leaderboard.'],
]
const ease3 = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export default function Home() {
  const { introDone, seqRef, detail } = useUI()
  const cv = useRef(null), ht = useRef(null), hcards = useRef(null), hint = useRef(null), s2 = useRef(null)
  const tip = useRef(null), page = useRef(null)
  const fx = useRef({ p: 0, seqY: 0, seqT: 0, until: 0 })
  const live = useRef({})
  live.current = { introDone, gameOpen: !!detail.id }
  useReveal(page)

  // scroll: the gamepad rises and the CD section overlays it
  const onScroll = useCallback(() => {
    const vh = innerHeight
    const p = Math.min(1, scrollY / vh)
    const f = fx.current
    f.p = p
    cv.current.style.transform = `translateY(${f.seqY - p * 70}vh) scale(${1 - p * 0.25})`
    ht.current.style.transform = `translateY(${f.seqT - p * 35}vh)`
    ht.current.style.opacity = 1 - p * 1.3
    hcards.current.style.opacity = Math.max(0, 1 - p * 1.3)
    hint.current.style.opacity = Math.max(0, 1 - p * 2.5)
    hint.current.style.pointerEvents = p > 0.4 ? 'none' : 'auto'
    if (scrollY > vh * 0.35) s2.current && s2.current.classList.add('in')
  }, [])

  // swipe: one gesture plays the whole parallax from the hero to the CDs section
  const seqOK = () => !seqRef.current && live.current.introDone && scrollY < 6 && !live.current.gameOpen
  const seqRun = useCallback(() => {
    if (!(!seqRef.current && live.current.introDone && scrollY < 6 && !live.current.gameOpen)) return
    if (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) { scrollTo({ top: innerHeight, behavior: 'smooth' }); return }
    seqRef.current = true
    const f = fx.current
    const de = document.documentElement
    const sp = ht.current.firstElementChild
    const H = innerHeight
    de.style.overflow = 'hidden'
    document.body.classList.add('seq')
    const t0 = performance.now()
    // 1: the gamepad slips down a little while ARENA moves to the centre
    const one = (t) => {
      const k = Math.min(1, (t - t0) / 1000), e = ease3(k)
      f.seqY = 7 * e; f.seqT = 14 * e
      if (sp) sp.style.opacity = 1 - e
      onScroll()
      if (k < 1) requestAnimationFrame(one); else two()
    }
    // 2: gamepad and title rise together and the next page slides over them
    const two = () => {
      const s0 = performance.now()
      const g = (t) => {
        const k = Math.min(1, (t - s0) / 1700)
        scrollTo({ top: ease3(k) * H, behavior: 'instant' })
        onScroll()
        if (k < 1) requestAnimationFrame(g); else end()
      }
      requestAnimationFrame(g)
    }
    const end = () => {
      scrollTo({ top: H, behavior: 'instant' })
      f.seqY = 0; f.seqT = 0
      if (sp) sp.style.opacity = ''
      document.body.classList.remove('seq')
      de.style.overflow = ''
      seqRef.current = false
      f.until = performance.now() + 900
      onScroll()
    }
    requestAnimationFrame(one)
  }, [onScroll, seqRef])

  useEffect(() => {
    onScroll()
    const f = fx.current
    const wheel = (e) => {
      if (seqRef.current || performance.now() < f.until) { if (e.deltaY) e.preventDefault(); return }
      if (e.deltaY > 0 && seqOK()) { e.preventDefault(); seqRun() }
    }
    let tY = null
    const ts = (e) => { tY = e.touches[0].clientY }
    const tm = (e) => {
      if (tY === null) return
      if (seqRef.current) { e.preventDefault(); return }
      if (tY - e.touches[0].clientY > 34 && seqOK()) { tY = null; e.preventDefault(); seqRun() }
    }
    const te = () => { tY = null }
    const key = (e) => {
      if ((e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') && !/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName) && seqOK()) { e.preventDefault(); seqRun() }
    }
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('wheel', wheel, { passive: false })
    addEventListener('touchstart', ts, { passive: true })
    addEventListener('touchmove', tm, { passive: false })
    addEventListener('touchend', te)
    addEventListener('keydown', key)
    return () => {
      removeEventListener('scroll', onScroll)
      removeEventListener('wheel', wheel)
      removeEventListener('touchstart', ts)
      removeEventListener('touchmove', tm)
      removeEventListener('touchend', te)
      removeEventListener('keydown', key)
      document.body.classList.remove('seq')
      document.documentElement.style.overflow = ''
      seqRef.current = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onScroll, seqRun])

  return (
    <>
      <div id="home" ref={page}>
        <section className="hero" id="hero">
          <h1 id="ht" ref={ht}><span>WELCOME TO</span>ARENA</h1>
          <div id="hcards" ref={hcards}>
            {HERO_STATS.map(([label, k, sub, x, dl]) => (
              <div className="hf-s" key={k} style={{ '--x': x, '--dl': dl }}>
                <small>{label}</small><CountUp k={k} loop /><span>{sub}</span>
              </div>
            ))}
          </div>
          <button className="swipe" id="swipeBtn" aria-label="Swipe to continue" onClick={seqRun}><span>Swipe</span><i>↓</i></button>
        </section>

        <OrbitSection tipRef={tip} hostRef={s2} />

        <section className="hs" id="s3">
          <div className="hs-in">
            <div className="hs-hd rv"><small>ARENA IN NUMBERS</small><h2>A community that never stops playing</h2><p>Live numbers from the Arena portal, updated as players join.</p></div>
            <div className="hs-nums">
              {NUMS.map(([ic, k, l]) => <div className="hn rv" key={k}><span className="hi">{ic}</span><CountUp k={k} /><small>{l}</small></div>)}
            </div>
          </div>
        </section>

        <section className="hs" id="s4">
          <div className="hs-in">
            <div className="hs-hd rv"><small>HIGHLIGHTS</small><h2>What is happening on Arena</h2><p>Upcoming tournaments, champions and games, sliding live.</p></div>
            <Highlights />
          </div>
        </section>

        <section className="hs" id="s5">
          <div className="hs-in">
            <div className="hs-hd rv"><small>HOW IT WORKS</small><h2>From login to leaderboard in four steps</h2></div>
            <div className="hw-g">
              {STEPS.map(([t, d], i) => <div className="hw rv" key={t}><i>{i + 1}</i><b>{t}</b><p>{d}</p></div>)}
            </div>
          </div>
        </section>

        <footer className="hf" id="s6">
          <Ticker />
          <div className="hf-in">
            <div><div className="hf-logo"><LogoMark />ARENA</div><p>The gaming tournament portal. Join, compete and rise.</p></div>
            <div><b>Explore</b><Link to="/games">Games</Link><Link to="/rankings">Rankings</Link><Link to="/about">About Us</Link><Link to="/profile">My Profile</Link></div>
            <div><b>Community</b><span>Daily and weekly tournaments</span><span>Solo, Duo and Squad modes</span><span>Auto-approved slots</span></div>
          </div>
          <div className="hf-bt">&copy; 2026 Arena. All rights reserved.</div>
        </footer>
      </div>

      <ControllerCanvas canvasRef={cv} fx={fx} tipRef={tip} />
      <div className="hint" id="hint" ref={hint}>
        <Link to="/games"><b style={{ color: '#7aa7ff' }}>✕</b>Games</Link>
        <Link to="/profile"><b style={{ color: '#ff6b6b' }}>○</b>Profile</Link>
        <Link to="/rankings"><b style={{ color: '#6be08f' }}>△</b>Rankings</Link>
        <Link to="/about"><b style={{ color: '#ff8fd0' }}>□</b>About</Link>
      </div>
      <div className="tip" id="tip" ref={tip} />
    </>
  )
}
