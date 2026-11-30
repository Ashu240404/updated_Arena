import { useSyncExternalStore } from 'react'
import { BUILTIN } from './games'

/*
 * Arena data layer (frontend only). Everything is stored in this browser's localStorage under
 * "arena_db", so the admin panel and the player site share the same data (also across tabs).
 * Swap this file for real API calls when a backend is added; the components only use `AD`.
 */
const K = 'arena_db'
const empty = () => ({ events: [], regs: [], games: [], profiles: [], slides: [] })

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(K))
    if (d && d.events && d.regs) return { ...empty(), ...d }
  } catch (e) {
    /* ignore */
  }
  return empty()
}

let st = load()
let version = 0
const subs = new Set()

const fire = () => {
  version++
  subs.forEach((f) => f())
}
const save = () => {
  try {
    localStorage.setItem(K, JSON.stringify(st))
  } catch (e) {
    /* storage full or blocked */
  }
  fire()
}
const subscribe = (f) => {
  subs.add(f)
  return () => subs.delete(f)
}
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === K) {
      st = load()
      fire()
    }
  })
}

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
const put = (arr, item) => {
  const i = arr.findIndex((x) => x.id === item.id)
  return i > -1 ? arr.map((x, k) => (k === i ? item : x)) : [...arr, item]
}

const DEFSL = [
  { id: 's_rank', type: 'rankers', title: 'Top rankers', sub: 'The best players on Arena right now.', game: '', count: 5, on: true, order: 0 },
  { id: 's_events', type: 'events', title: 'Upcoming events', sub: 'Book your slot before it fills up.', count: 3, on: true, order: 1 },
  { id: 's_news', type: 'news', title: 'Latest from Arena', sub: 'News and announcements.', text: 'New games are added every week\nSquad tournaments with auto-approved slots\nLeaderboards update after every match\nUnlock badges and climb from Rookie to Legend', on: true, order: 2 },
  { id: 's_spot', type: 'spot', title: 'New on Arena', sub: 'Fresh games to try.', count: 4, on: true, order: 3 },
]

function mk(ev, user, slot, info = {}) {
  return {
    id: ev.id + '__' + slot, eventId: ev.id, user, gameId: info.gameId || '', ign: info.ign || '',
    game: ev.game, mode: ev.mode, date: ev.date, time: ev.time, slot,
    status: ev.auto ? 'Approved' : 'Pending', at: new Date().toISOString(),
  }
}

export const AD = {
  uid, mk, subscribe,
  events: () => st.events,
  regs: () => st.regs,
  games: () => st.games,
  profiles: () => st.profiles,

  /* ---- games: built-in list + admin overrides, deletions and extra games ---- */
  list() {
    const del = {}, ov = {}, extra = []
    st.games.forEach((x) => {
      if (x.deleted) del[x.id] = 1
      else if (x.over) ov[x.id] = x
      else extra.push(x)
    })
    const base = BUILTIN.filter((g) => !del[g.id]).map((g) => {
      const o = { ...g, b: 1 }
      const v = ov[g.id]
      if (v) for (const k in v) if (k !== 'over' && k !== 'id') o[k] = v[k]
      return o
    })
    return base.concat(extra.sort((p, q) => String(p.at).localeCompare(String(q.at))))
  },
  addGame(g) { st = { ...st, games: put(st.games, g) }; save() },
  delGame(id, isBuiltin) {
    st = { ...st, games: st.games.filter((x) => x.id !== id) }
    if (isBuiltin) st.games = [...st.games, { id, deleted: true }]
    save()
  },
  restoreGames() { st = { ...st, games: st.games.filter((x) => !x.deleted) }; save() },

  /* ---- tournaments + registrations ---- */
  addEvent(e) { st = { ...st, events: put(st.events, e) }; save() },
  delEvent(id) {
    st = { ...st, events: st.events.filter((e) => e.id !== id), regs: st.regs.filter((r) => r.eventId !== id) }
    save()
  },
  addReg(r) { st = { ...st, regs: put(st.regs, r) }; save() },
  approve(id) { st = { ...st, regs: st.regs.map((r) => (r.id === id ? { ...r, status: 'Approved' } : r)) }; save() },
  delReg(id) { st = { ...st, regs: st.regs.filter((r) => r.id !== id) }; save() },
  /** Book the first free slot. Returns "ok" | "full" | "already". */
  join(ev, user, info) {
    const rs = st.regs.filter((r) => r.eventId === ev.id)
    if (rs.some((r) => r.user === user)) return 'already'
    if (rs.length >= ev.slots) return 'full'
    const used = rs.map((r) => r.slot)
    let s = 1
    while (used.indexOf(s) > -1) s++
    AD.addReg(mk(ev, user, s, info))
    return 'ok'
  },

  /* ---- profiles ---- */
  saveProfile(p) { st = { ...st, profiles: put(st.profiles, p) }; save() },

  /* ---- home highlight slides ---- */
  slideList(all) {
    const d = st.slides.filter((x) => !x.cfg)
    const c = st.slides.find((x) => x.cfg)
    const l = d.length || (c && c.custom) ? d.slice() : DEFSL.map((x) => ({ ...x }))
    l.sort((p, q) => (p.order || 0) - (q.order || 0))
    return all ? l : l.filter((x) => x.on !== false)
  },
  cfg() {
    const c = st.slides.find((x) => x.cfg) || {}
    return { speed: Math.max(3, Math.min(30, +c.speed || 6)), auto: c.auto !== false }
  },
  saveSlides(list) {
    const c = st.slides.find((x) => x.cfg) || {}
    const cf = { id: '_cfg', cfg: true, custom: true, speed: c.speed || 6, auto: c.auto !== false }
    st = { ...st, slides: [...list.map((s, i) => ({ ...s, order: i })), cf] }
    save()
  },
  slideCfgOnly(cfg) {
    const c = st.slides.find((x) => x.cfg) || {}
    const cf = { id: '_cfg', cfg: true, custom: !!c.custom, speed: cfg.speed, auto: cfg.auto }
    st = { ...st, slides: [...st.slides.filter((x) => !x.cfg), cf] }
    save()
  },
  resetSlides() { st = { ...st, slides: [] }; save() },
}

/** Re-render the calling component whenever Arena data changes. Returns the AD API. */
export function useStore() {
  useSyncExternalStore(subscribe, () => version)
  return AD
}
