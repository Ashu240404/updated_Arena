import { useMemo } from 'react'
import { AD, useStore } from '../data/store'

/** Current list of games (built-in + admin edits), refreshed whenever data changes. */
export function useGames() {
  useStore()
  const games = AD.list()
  const sig = games.map((g) => g.id + ':' + (g.src || '').length + ':' + g.n + g.c + (g.t || '') + (g.m || '')).join('|')
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => games, [sig])
}

export const gameByName = (games, n) => games.find((g) => g.n.toLowerCase() === String(n).toLowerCase())
