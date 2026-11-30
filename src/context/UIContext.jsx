import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'

const Ctx = createContext(null)

/**
 * App-wide UI state that more than one page needs:
 *  - introDone: the golden "A" opening has finished
 *  - seqRef: the swipe sequence on the home page is running
 *  - game detail overlay (opened from the Games page, the CD ring and the home slider)
 *  - profile pop-up (welcome / edit)
 */
export function UIProvider({ children }) {
  const [introDone, setIntroDone] = useState(false)
  const seqRef = useRef(false)
  const [detail, setDetail] = useState({ id: null, x: 0, y: 0 })
  const [pm, setPm] = useState({ open: false, mode: 'edit' })
  const [accPreview, setAccPreview] = useState(null) // live theme preview while the profile pop-up is open

  const openGame = useCallback((id, e) => setDetail({ id, x: e ? e.clientX : innerWidth / 2, y: e ? e.clientY : innerHeight / 2 }), [])
  const closeGame = useCallback(() => setDetail((d) => (d.id ? { ...d, id: null } : d)), [])
  const openPM = useCallback((mode) => setPm({ open: true, mode }), [])
  const closePM = useCallback(() => setPm((p) => ({ ...p, open: false })), [])

  const value = useMemo(
    () => ({ introDone, setIntroDone, seqRef, detail, openGame, closeGame, pm, openPM, closePM, accPreview, setAccPreview }),
    [introDone, detail, pm, accPreview, openGame, closeGame, openPM, closePM],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useUI = () => useContext(Ctx)
