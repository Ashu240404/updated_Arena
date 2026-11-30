import { AD } from '../data/store'

export const evState = (e) => {
  const n = new Date()
  const t = new Date(e.date + 'T' + (e.time || '00:00'))
  if (isNaN(t)) return 'up'
  return t < n ? 'done' : e.date === n.toISOString().slice(0, 10) ? 'today' : 'up'
}
export const byAt = (a, b) => String(b.at).localeCompare(String(a.at))

/** Every known player: profiles merged with anyone who only appears in registrations. */
export function usersList() {
  const map = {}
  AD.profiles().forEach((p) => {
    map[String(p.user).toLowerCase()] = { name: p.name || p.user, user: p.user, pid: p.pid || '', created: p.created || '', pic: p.pic || '', rs: [] }
  })
  AD.regs().forEach((r) => {
    const k = String(r.user).toLowerCase()
    if (!map[k]) map[k] = { name: r.user, user: r.user, pid: '', created: '', pic: '', rs: [] }
    map[k].rs.push(r)
  })
  return Object.keys(map).map((k) => {
    const u = map[k]
    const c = {}
    let best = '', bn = 0, last = ''
    u.rs.forEach((r) => {
      c[r.game] = (c[r.game] || 0) + 1
      if (c[r.game] > bn) { bn = c[r.game]; best = r.game }
      if (String(r.at) > last) last = String(r.at)
    })
    u.n = u.rs.length
    u.ok = u.rs.filter((r) => r.status === 'Approved').length
    u.pend = u.n - u.ok
    u.fav = best
    u.last = last
    return u
  })
}

/** Adds a few demo tournaments with players so the admin pages have something to show. */
export function loadDemoData() {
  const names = ['Ashu', 'Ravi', 'Meena', 'Kiran', 'Sai', 'Priya', 'Arjun', 'Neha', 'Vikram', 'Divya', 'Rohit', 'Anjali']
  const THEMES = [['Neon Purple', '#743BFF'], ['Inferno Red', '#ff4d4d'], ['Toxic Green', '#3dff8a'], ['Ocean Blue', '#398BFF'], ['Royal Gold', '#D8B45A']]
  ;[['Battlefield V', 3, 'Squad', 8, true], ['Uncharted', 0, 'Duo', 6, true], ['COD MW II', 1, 'Solo', 5, false]].forEach((x, i) => {
    const T = THEMES[x[1]]
    const ev = { id: AD.uid() + i, game: x[0], theme: T[0], color: T[1], date: new Date(Date.now() + (i + 1) * 864e5).toISOString().slice(0, 10), time: ['18:00', '20:30', '21:00'][i], mode: x[2], slots: x[3], auto: x[4] }
    AD.addEvent(ev)
    const n = i === 1 ? x[3] : Math.min(x[3] - 1, 4 + i)
    for (let k = 0; k < n; k++) {
      const r = AD.mk(ev, names[(k + i * 3) % names.length], k + 1)
      r.gameId = String(10000000 + Math.floor(Math.random() * 89999999))
      r.ign = names[(k + i * 3) % names.length] + '_gg'
      r.status = ev.auto || k % 2 ? 'Approved' : 'Pending'
      r.at = new Date(Date.now() - k * 36e5).toISOString()
      AD.addReg(r)
    }
  })
}
