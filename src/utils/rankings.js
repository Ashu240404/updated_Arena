import { AD } from '../data/store'
import { POOL } from '../data/games'

/** Demo leaderboard for a game: real in-game names from registrations first, then a fixed pool of demo players. */
export function rkRows(games, gi) {
  const g = games[gi]
  if (!g) return []
  const real = []
  AD.regs().forEach((r) => {
    if (r.game.toLowerCase() === g.n.toLowerCase() && r.ign && !real.includes(r.ign)) real.push(r.ign)
  })
  const names = real.concat(POOL.slice((gi * 2) % POOL.length), POOL).filter((n, i, a) => a.indexOf(n) === i).slice(0, 12)
  return names.map((n, i) => ({
    n, i,
    stars: 3150 - i * 210 - ((i * 37 + gi * 11) % 29),
    wr: Math.max(48, 78.5 - i * 2.6 - ((i * 7 + gi * 3) % 9) / 10),
    tr: (i + gi) % 3,
    tier: i < 3 ? 'Champion' : i < 6 ? 'Elite' : 'Pro',
  }))
}
