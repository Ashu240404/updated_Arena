import { AD } from '../data/store'
import { PTHEMES, PTHIRD, TIERS } from '../data/games'
import { h32, pKey, rgbs, todayStr } from './helpers'

export const isMine = (r, user) => !!user && String(r.user).toLowerCase() === user.toLowerCase()
export const myProfile = (user) => (user ? AD.profiles().find((p) => p.id === pKey(user)) || null : null)

export const newProfile = (user) => ({
  id: pKey(user), user, name: user, pid: 'ARN-' + (100000 + (h32(user.toLowerCase()) % 900000)),
  bio: '', accent: 0, fav: [], pic: '', created: new Date().toISOString(),
})

/** CSS variables that colour the Profile page and its pop-up for the chosen theme. */
export function themeStyle(i) {
  const T = PTHEMES[i] || PTHEMES[0]
  return { '--b1': rgbs(T[3]), '--b2': rgbs(T[1]), '--b3': PTHIRD[i] || PTHIRD[0], '--ac': T[1] }
}

/** Demo stats: wins/losses are generated from a hash for approved tournaments whose date has passed. */
export function pStats(user) {
  const rs = AD.regs().filter((r) => isMine(r, user))
  const now = todayStr()
  const done = rs.filter((r) => r.status === 'Approved' && r.date < now)
  const wins = done.filter((r) => h32(user.toLowerCase() + r.eventId) % 100 < 58).length
  const xp = rs.length * 100 + done.length * 100 + wins * 150
  let ti = 0
  TIERS.forEach((t, i) => { if (xp >= t[1]) ti = i })
  const cur = TIERS[ti][1]
  const nx = TIERS[ti + 1]
  return {
    rs, done: done.length, wins, losses: done.length - wins,
    pct: done.length ? Math.round((wins / done.length) * 100) : 0,
    xp, tier: TIERS[ti][0], next: nx ? nx[0] : null,
    prog: nx ? (xp - cur) / (nx[1] - cur) : 1, toNext: nx ? nx[1] - xp : 0,
  }
}

export const BADGES = [
  ['First Blood', '★', 'Join your first tournament', (s) => s.rs.length >= 1],
  ['Hat Trick', '✦', 'Join 3 tournaments', (s) => s.rs.length >= 3],
  ['Solo Sniper', '◎', 'Join a Solo tournament', (s) => s.rs.some((r) => r.mode === 'Solo')],
  ['Duo Dynamic', '❖', 'Join a Duo tournament', (s) => s.rs.some((r) => r.mode === 'Duo')],
  ['Squad Player', '⚔', 'Join a Squad tournament', (s) => s.rs.some((r) => r.mode === 'Squad')],
  ['Collector', '♛', 'Play 3 different games', (s) => new Set(s.rs.map((r) => r.game)).size >= 3],
  ['Winner', '✔', 'Win a tournament', (s) => s.wins >= 1],
  ['Veteran', '⧗', 'Member for 7 days', (s, p) => Date.now() - new Date(p.created).getTime() > 6048e5],
]
