import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { asset } from '../../config'

/*
 * The 3D PS5 DualSense hero. Glassy material, studio reflections, mouse parallax, and four invisible discs over the
 * face buttons (✕ Games, ○ Profile, △ Rankings, □ About) that light up and navigate when clicked.
 * `fx.current.p` (scroll progress 0..1) is written by the Home page and read here every frame.
 */
const BUTTONS = [
  [0.122, 0.03, '/games', '✕  Games'],
  [0.15, 0.058, '/profile', '○  Profile'],
  [0.122, 0.087, '/rankings', '△  Rankings'],
  [0.094, 0.058, '/about', '□  About'],
]

export default function ControllerCanvas({ canvasRef, fx, tipRef }) {
  const navigate = useNavigate()
  const navRef = useRef(navigate)
  navRef.current = navigate

  useEffect(() => {
    const cv = canvasRef.current
    let R
    try {
      R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true })
    } catch (e) {
      console.warn('WebGL is not available, the 3D controller is skipped.', e)
      return
    }
    R.setPixelRatio(Math.min(devicePixelRatio, 2))
    R.outputEncoding = THREE.sRGBEncoding
    const S = new THREE.Scene()
    const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 100)
    S.add(new THREE.HemisphereLight(0xffffff, 0x3a3a60, 1.1))
    const dl = new THREE.DirectionalLight(0xffffff, 1.4); dl.position.set(3, 5, 8); S.add(dl)
    const pl = new THREE.PointLight(0x7a5cff, 1.6, 30); pl.position.set(-6, -2, 5); S.add(pl)
    const pl2 = new THREE.PointLight(0x40e0a0, 1, 30); pl2.position.set(6, 3, 4); S.add(pl2)

    // studio reflections for the glossy glass look
    try {
      const pm = new THREE.PMREMGenerator(R)
      const es = new THREE.Scene()
      es.background = new THREE.Color(0x120a30)
      ;[[8, 6, 6, 0xffffff, 4], [-8, 4, 3, 0x8a6bff, 3], [0, -6, 6, 0x40e0a0, 2], [0, 8, -6, 0xffffff, 3], [0, 0, 9, 0xaab8ff, 1.5]].forEach((l) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(6, 2, 0.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(l[3]).multiplyScalar(l[4]) }))
        b.position.set(l[0], l[1], l[2]); b.lookAt(0, 0, 0); es.add(b)
      })
      S.environment = pm.fromScene(es, 0.04).texture
    } catch (e) { /* no reflections */ }

    const G = new THREE.Group()
    const M = new THREE.Group()
    M.scale.setScalar(12.6)
    G.add(M); S.add(G)
    G.rotation.x = 0.12

    // clickable face buttons: invisible discs placed over the model buttons (model units)
    const btns = BUTTONS.map((d) => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(0.0125, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthTest: false, depthWrite: false }))
      m.position.set(d[0], d[1], 0.067); m.renderOrder = 5
      m.userData = { to: d[2], label: d[3], o: 0, down: 0 }
      M.add(m)
      return m
    })

    new GLTFLoader().load(asset('assets/dualsense.glb'), (g) => {
      const s = g.scene
      s.rotation.y = Math.PI
      s.traverse((o) => {
        if (!o.isMesh) return
        const q = o.material
        o.material = new THREE.MeshPhysicalMaterial({
          color: 0xdfe6ff, map: q.map || null, normalMap: q.normalMap || null,
          emissive: q.emissive || new THREE.Color(0), emissiveMap: q.emissiveMap || null,
          roughness: 0.06, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.8,
          transparent: true, opacity: 0.46, side: THREE.DoubleSide, depthWrite: false,
        })
        o.renderOrder = 1
      })
      M.add(s)
    }, undefined, (e) => console.error('Could not load the controller model', e))

    // interaction
    const ray = new THREE.Raycaster()
    const mv = new THREE.Vector2()
    let hov = null, mx = 0, my = 0
    const tip = tipRef.current
    const pick = (e) => {
      if (!document.body.classList.contains('home') || scrollY > innerHeight * 0.45) return null
      if (e.target.closest && e.target.closest('nav,.hint,a,button')) return null
      const r = cv.getBoundingClientRect()
      mv.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      ray.setFromCamera(mv, cam)
      const h = ray.intersectObjects(btns)
      return h[0] ? h[0].object : null
    }
    const onMove = (e) => {
      mx = e.clientX / innerWidth - 0.5
      my = e.clientY / innerHeight - 0.5
      hov = pick(e)
      document.body.style.cursor = hov ? 'pointer' : ''
      if (hov) { tip.textContent = hov.userData.label; tip.style.display = 'block'; tip.style.left = e.clientX + 16 + 'px'; tip.style.top = e.clientY + 16 + 'px' }
      else tip.style.display = 'none'
    }
    const onDown = (e) => { const b = pick(e); if (b) b.userData.down = 1 }
    const onUp = (e) => {
      const b = pick(e)
      btns.forEach((x) => { x.userData.down = 0 })
      if (b) { const to = b.userData.to; setTimeout(() => navRef.current(to), 140) }
    }
    const size = () => {
      const w = innerWidth, h = innerHeight
      R.setSize(w, h, false)
      cam.aspect = w / h
      cam.position.z = 11 * Math.max(1, 1.5 / (w / h))
      cam.updateProjectionMatrix()
    }
    addEventListener('pointermove', onMove)
    addEventListener('pointerdown', onDown)
    addEventListener('pointerup', onUp)
    addEventListener('resize', size)
    size()

    let raf = 0
    const loop = (t) => {
      raf = requestAnimationFrame(loop)
      const p = fx.current.p
      if (p >= 0.995) return
      t *= 0.001
      G.position.y = -0.9 + Math.sin(t * 1.4) * 0.1
      G.rotation.y += (mx * 0.7 + p * 0.6 - G.rotation.y) * 0.06
      G.rotation.x += (0.12 + my * 0.4 + p * 0.5 - G.rotation.x) * 0.06
      G.rotation.z += (p * -0.35 - G.rotation.z) * 0.06
      btns.forEach((b) => {
        const u = b.userData
        const to = u.down ? 0.7 : b === hov ? 0.4 : 0
        u.o += (to - u.o) * 0.3
        b.material.opacity = u.o
        b.scale.setScalar(u.down ? 0.85 : 1)
      })
      R.render(S, cam)
    }
    loop(0)

    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerdown', onDown)
      removeEventListener('pointerup', onUp)
      removeEventListener('resize', size)
      document.body.style.cursor = ''
      tip.style.display = 'none'
      S.traverse((o) => {
        if (o.geometry) o.geometry.dispose()
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose())
      })
      R.dispose()
    }
  }, [canvasRef, fx, tipRef])

  return <canvas id="cv" ref={canvasRef} />
}
