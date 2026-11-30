import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import * as THREE from 'three'
import { useUI } from '../../context/UIContext'
import { useGames } from '../../hooks/useGames'

const T = THREE
const A_POINTS = [[12, 1.5], [23, 22.5], [17.8, 22.5], [12, 11.2], [6.2, 22.5], [1, 22.5]]

/*
 * Section 2 of the home page: a golden 3D "A" with every game's CD circling it like a carousel.
 * Drag to spin the ring, hover a CD for its name, click a CD to open that game.
 * The scene is built once; when the game list changes only the discs are rebuilt (rebuildRef).
 */
export default function OrbitSection({ tipRef, hostRef: extHost }) {
  const { openGame } = useUI()
  const games = useGames()
  const ownHost = useRef(null)
  const hostRef = extHost || ownHost
  const canvasRef = useRef(null)
  const rebuildRef = useRef(null)
  const gamesRef = useRef(games)
  gamesRef.current = games
  const openRef = useRef(openGame)
  openRef.current = openGame

  useEffect(() => {
    const cvs = canvasRef.current
    const host = hostRef.current
    const tip = tipRef.current
    let R2
    try {
      R2 = new T.WebGLRenderer({ canvas: cvs, antialias: true, alpha: true })
    } catch (e) {
      console.warn('WebGL is not available, the CD ring is skipped.', e)
      return
    }
    R2.setPixelRatio(Math.min(devicePixelRatio, 2))
    R2.outputEncoding = T.sRGBEncoding
    const sc = new T.Scene()
    const cam = new T.PerspectiveCamera(35, 1, 0.1, 100)
    cam.position.set(0, 0, 12)
    try {
      const pm = new T.PMREMGenerator(R2)
      const es = new T.Scene()
      es.background = new T.Color(0x3a2608)
      ;[[8, 6, 6, 0xfff1c4, 5], [-8, 4, 3, 0xffc65a, 4], [0, -6, 6, 0xffe2a0, 2.5], [0, 8, -6, 0xffffff, 3], [0, 0, 9, 0xffe9b0, 2.5]].forEach((l) => {
        const b = new T.Mesh(new T.BoxGeometry(6, 2, 0.2), new T.MeshBasicMaterial({ color: new T.Color(l[3]).multiplyScalar(l[4]) }))
        b.position.set(l[0], l[1], l[2]); b.lookAt(0, 0, 0); es.add(b)
      })
      sc.environment = pm.fromScene(es, 0.04).texture
    } catch (e) { /* no reflections */ }
    sc.add(new T.AmbientLight(0xfff0d0, 0.6))
    const key = new T.PointLight(0xffe7a8, 1.4, 40); key.position.set(3, 4, 8); sc.add(key)
    const sweep = new T.PointLight(0xffe9b0, 2.2, 16); sc.add(sweep)
    const ALL = new T.Group(); sc.add(ALL)
    const AY = 0.81, RC = 0.95, TILT = 0.3, CS = Math.cos(TILT), SN = Math.sin(TILT)
    let RX = 3.9

    // golden A
    const sh = new T.Shape()
    A_POINTS.forEach((p, i) => { const x = p[0] - 12, y = -(p[1] - 12); if (i) sh.lineTo(x, y); else sh.moveTo(x, y) })
    sh.closePath()
    const geo = new T.ExtrudeGeometry(sh, { depth: 3.2, bevelEnabled: true, bevelThickness: 0.7, bevelSize: 0.55, bevelSegments: 5, curveSegments: 2 })
    geo.translate(0, 0, -1.6)
    const A = new T.Mesh(geo, new T.MeshPhysicalMaterial({ color: 0xd8b45a, metalness: 1, roughness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.12, envMapIntensity: 1.2, emissive: 0x4a3510, emissiveIntensity: 0.3 }))
    A.scale.setScalar(4.08 / 21)
    const AG = new T.Group(); AG.position.y = AY; AG.add(A); ALL.add(AG)

    const gc = document.createElement('canvas'); gc.width = gc.height = 256
    const gx = gc.getContext('2d')
    const gr = gx.createRadialGradient(128, 128, 0, 128, 128, 128)
    gr.addColorStop(0, 'rgba(255,214,110,.8)'); gr.addColorStop(0.4, 'rgba(255,190,70,.24)'); gr.addColorStop(1, 'rgba(255,190,70,0)')
    gx.fillStyle = gr; gx.fillRect(0, 0, 256, 256)
    const glow = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(gc), blending: T.AdditiveBlending, depthWrite: false, transparent: true }))
    glow.position.set(0, AY, -1.2); glow.scale.set(9, 9, 1); ALL.add(glow)

    // CD textures
    let discs = [], picks = []
    const CACHE = {}
    const tl = new T.TextureLoader()
    const sheen = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 256
      const x = c.getContext('2d')
      let g
      if (x.createConicGradient) {
        g = x.createConicGradient(0, 128, 128)
        ;['#ff6b9a', '#ffd36b', '#6bffb0', '#6bb8ff', '#c06bff', '#ff6b9a'].forEach((cl, i, a) => g.addColorStop(i / (a.length - 1), cl))
      } else {
        g = x.createLinearGradient(0, 0, 256, 256)
        g.addColorStop(0, '#ff6b9a'); g.addColorStop(0.5, '#6bffb0'); g.addColorStop(1, '#6bb8ff')
      }
      x.fillStyle = g; x.fillRect(0, 0, 256, 256)
      return new T.CanvasTexture(c)
    })()
    const procTex = (g) => {
      const c = document.createElement('canvas'); c.width = c.height = 256
      const x = c.getContext('2d')
      const cs = (g.c || '#6d3df0,#1b0b52').split(',')
      const q = x.createLinearGradient(0, 0, 256, 256)
      q.addColorStop(0, cs[0]); q.addColorStop(1, cs[1] || cs[0])
      x.fillStyle = q; x.fillRect(0, 0, 256, 256)
      x.fillStyle = 'rgba(255,255,255,.85)'; x.font = '700 84px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'
      x.fillText(g.n.slice(0, 2).toUpperCase(), 128, 128)
      const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding
      return t
    }
    const dtex = (g) => {
      const s = g.src || ''
      if (!s) return procTex(g)
      const k = g.id + ':' + s.length
      if (CACHE[k]) return CACHE[k]
      const t = tl.load(s, (tx) => {
        const im = tx.image
        const w = im && im.width, h = im && im.height
        if (w && h) {
          const r = w / h
          let fy = 0.4
          const mm = g.f && g.f.match(/(\d+)%\s+(\d+)%/)
          if (mm) fy = +mm[2] / 100
          if (r < 1) { tx.repeat.set(1, r); tx.offset.set(0, (1 - r) * (1 - fy)) }
          else if (r > 1) { tx.repeat.set(1 / r, 1); tx.offset.set((1 - 1 / r) / 2, 0) }
          tx.needsUpdate = true
        }
      })
      t.encoding = T.sRGBEncoding
      CACHE[k] = t
      return t
    }
    const lblTex = (g) => {
      const c = document.createElement('canvas'); c.width = 256; c.height = 64
      const x = c.getContext('2d')
      const t = g.n.toUpperCase()
      const fs = t.length > 12 ? 24 : t.length > 9 ? 28 : 32
      x.font = `700 ${fs}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'
      x.shadowColor = 'rgba(0,0,0,.85)'; x.shadowBlur = 8; x.fillStyle = '#f3efff'; x.fillText(t, 128, 32)
      const tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding
      return tx
    }
    const silver = new T.MeshStandardMaterial({ color: 0x9a94bd, metalness: 0.6, roughness: 0.35, envMapIntensity: 0.8 })
    const mkDisc = (g) => {
      const grp = new T.Group()
      const tx = dtex(g)
      const face = new T.Mesh(new T.RingGeometry(0.14, 1, 64), new T.MeshBasicMaterial({ map: tx, color: 0xe9e7f2})); face.position.z = 0.03
      const shn = new T.Mesh(new T.RingGeometry(0.14, 1, 64), new T.MeshBasicMaterial({ map: sheen, transparent: true, opacity: 0.06, blending: T.AdditiveBlending, depthWrite: false })); shn.position.z = 0.035
      const back = new T.Mesh(new T.RingGeometry(0.14, 1, 64), silver); back.rotation.y = Math.PI; back.position.z = -0.03
      const rim = new T.Mesh(new T.CylinderGeometry(1, 1, 0.06, 64, 1, true), silver); rim.rotation.x = Math.PI / 2
      const hub = new T.Mesh(new T.RingGeometry(0.14, 0.27, 48), new T.MeshBasicMaterial({ color: 0x9b6bff, transparent: true, opacity: 0.28, side: T.DoubleSide, depthWrite: false })); hub.position.z = 0.04
      const edge = new T.Mesh(new T.RingGeometry(0.93, 1, 64), new T.MeshBasicMaterial({ color: 0x9b6bff, transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false })); edge.position.z = 0.036
      const halo = new T.Mesh(new T.RingGeometry(1, 1.07, 64), new T.MeshBasicMaterial({ color: 0x398bff, transparent: true, opacity: 0.18, blending: T.AdditiveBlending, depthWrite: false })); halo.position.z = 0.02
      const hit = new T.Mesh(new T.CircleGeometry(1, 32), new T.MeshBasicMaterial({ visible: false, side: T.DoubleSide })); hit.position.z = 0.05; hit.userData.g = g
      grp.add(face, shn, back, rim, hub, edge, halo, hit)
      face.userData.g = g
      const lb = new T.Sprite(new T.SpriteMaterial({ map: lblTex(g), transparent: true, depthTest: false })); lb.renderOrder = 10
      return { grp, face, hit, lb, hs: 1, hz: 0, rz: Math.random() * 6.28 }
    }
    let n = 0, bs = 0.5
    const rebuild = () => {
      discs.forEach((d) => { ALL.remove(d.grp); ALL.remove(d.lb); d.grp.traverse((o) => { if (o.geometry) o.geometry.dispose() }) })
      discs = []; picks = []
      const GAMES = gamesRef.current
      n = GAMES.length
      RX = Math.max(2.6, Math.min(3.9, (n * 1.45) / (2 * Math.PI)))
      bs = Math.min(0.56, ((2 * Math.PI * RX) / Math.max(n, 1)) * 0.317)
      GAMES.forEach((g) => { const d = mkDisc(g); ALL.add(d.grp); ALL.add(d.lb); discs.push(d); picks.push(d.hit) })
    }
    rebuildRef.current = rebuild

    let vis = !window.IntersectionObserver
    let io
    if (window.IntersectionObserver) { io = new IntersectionObserver((en) => { vis = en[0].isIntersecting }, { threshold: 0.05 }); io.observe(host) }
    const size = () => {
      const w = host.clientWidth || innerWidth, h = host.clientHeight || innerHeight
      R2.setSize(w, h, false)
      cam.aspect = w / h
      cam.updateProjectionMatrix()
      ALL.scale.setScalar(Math.min(1, cam.aspect / 1.3))
    }
    addEventListener('resize', size)
    size()

    // hover, click, drag to spin the ring
    const ray = new T.Raycaster()
    const mv = new T.Vector2()
    let hv = null, mx = 0, my = 0, ang = 0, vang = 0, drag = null, moved = 0, slow = 1
    const pick = (e) => {
      const r = host.getBoundingClientRect()
      mv.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      ray.setFromCamera(mv, cam)
      const h = ray.intersectObjects(picks.concat([A]), false)[0]
      return h && h.object.userData.g ? h.object : null
    }
    const onDown = (e) => { if (e.target.closest && e.target.closest('a,button')) return; drag = e.clientX; moved = 0; vang = 0 }
    const onWinMove = (e) => { if (drag === null) return; const dx = e.clientX - drag; drag = e.clientX; moved += Math.abs(dx); vang = (-dx / (host.clientWidth || 1)) * 3; ang += vang }
    const onWinUp = () => { drag = null }
    const onMove = (e) => {
      const r = host.getBoundingClientRect()
      mx = (e.clientX - r.left) / r.width - 0.5; my = (e.clientY - r.top) / r.height - 0.5
      if (drag !== null) return
      if (e.target.closest && e.target.closest('a,button')) { hv = null; tip.style.display = 'none'; return }
      const o = pick(e)
      hv = o
      host.style.cursor = o ? 'pointer' : ''
      if (o) { tip.textContent = o.userData.g.n; tip.style.display = 'block'; tip.style.left = e.clientX + 16 + 'px'; tip.style.top = e.clientY + 16 + 'px' }
      else tip.style.display = 'none'
    }
    const onLeave = () => { hv = null; tip.style.display = 'none' }
    const onClick = (e) => {
      if (moved > 6) return
      if (e.target.closest && e.target.closest('a,button')) return
      const o = pick(e)
      if (o) openRef.current(o.userData.g.id, e)
    }
    host.addEventListener('pointerdown', onDown)
    addEventListener('pointermove', onWinMove)
    addEventListener('pointerup', onWinUp)
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerleave', onLeave)
    host.addEventListener('click', onClick)

    let last = 0, raf = 0
    const loop = (t) => {
      raf = requestAnimationFrame(loop)
      if (!vis || !document.body.classList.contains('home')) return
      t *= 0.001
      const dt = Math.min(0.05, t - last); last = t
      slow += ((hv ? 0.15 : 1) - slow) * 0.08
      AG.rotation.y = Math.sin(t * 0.45) * 0.7 + mx * 0.5
      AG.rotation.x = my * 0.25 + Math.sin(t * 0.3) * 0.08
      sweep.position.set(Math.cos(t * 0.8) * 5, AY + Math.sin(t * 0.55) * 3, 4)
      glow.material.opacity = 0.8 + 0.2 * Math.sin(t * 1.6)
      if (drag === null) { ang += vang + dt * 0.22 * slow; vang *= 0.93 }
      const step = n ? (Math.PI * 2) / n : 0
      discs.forEach((d, i) => {
        const a = ang + i * step, fr = (Math.sin(a) + 1) / 2, hov = hv === d.hit
        const x = RX * Math.cos(a), z = RX * Math.sin(a) * CS, y = RC - RX * Math.sin(a) * SN
        d.hz += ((hov ? 0.6 : 0) - d.hz) * 0.12
        d.hs += ((hov ? 1.22 : 1) - d.hs) * 0.14
        d.rz += dt * (0.16 + (i % 3) * 0.03)
        const s = bs * d.hs
        d.grp.position.set(x, y, z + d.hz)
        const k = 1 - Math.min(1, d.hz / 0.6)
        d.grp.rotation.set(0.06 * k, -0.2 * k, d.rz)
        d.grp.scale.setScalar(s)
        d.face.material.color.setScalar(0.91 * (0.6 + 0.4 * fr))
        d.lb.position.set(x, y - 1.15 * s, z + d.hz + 0.3)
        d.lb.scale.set(1.9 * s, 0.48 * s, 1)
        d.lb.material.opacity = Math.max(0, Math.min(1, (fr - 0.5) * 3))
      })
      R2.render(sc, cam)
    }
    loop(0)
    rebuild()

    return () => {
      cancelAnimationFrame(raf)
      io && io.disconnect()
      removeEventListener('resize', size)
      removeEventListener('pointermove', onWinMove)
      removeEventListener('pointerup', onWinUp)
      host.removeEventListener('pointerdown', onDown)
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
      host.removeEventListener('click', onClick)
      tip.style.display = 'none'
      sc.traverse((o) => {
        if (o.geometry) o.geometry.dispose()
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { if (m.map) m.map.dispose(); m.dispose() })
      })
      R2.dispose()
      rebuildRef.current = null
    }
  }, [tipRef, hostRef])

  // game list changed (admin added / removed / edited a game): rebuild only the discs
  useEffect(() => { rebuildRef.current && rebuildRef.current() }, [games])

  return (
    <section id="s2" ref={hostRef}>
      <canvas id="orb" ref={canvasRef} />
      <h2 className="c tl">Compete<small>Join daily and weekly gaming tournaments.</small></h2>
      <h2 className="c tr">Rank up<small>Climb the leaderboard with every win.</small></h2>
      <h2 className="c bl">Win<small>Earn trophies, badges and bragging rights.</small></h2>
      <h2 className="c br">Repeat<small>New tournaments start every week.</small></h2>
      <div className="mid">
        <p>Think big. Play bigger.</p>
        <Link className="btn" to="/games">Explore Games ↗</Link>
      </div>
    </section>
  )
}
