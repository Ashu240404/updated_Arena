import { useEffect, useRef } from 'react'
import { AD } from '../data/store'
import { useAuth } from '../context/AuthContext'
import { useUI } from '../context/UIContext'
import { useMyProfile } from '../hooks/useMyProfile'
import { pKey } from '../utils/helpers'
import { newProfile } from '../utils/profile'

/** Invisible helper: creates the player profile on first login and opens the welcome pop-up once. */
export default function ProfileGate() {
  const { user } = useAuth()
  const { introDone, seqRef, pm, openPM } = useUI()
  const p = useMyProfile()
  const shown = useRef({})

  useEffect(() => {
    if (user && !p) AD.saveProfile(newProfile(user))
  }, [user, p])

  useEffect(() => {
    if (!user || !p || p.seen || shown.current[pKey(user)] || !introDone || seqRef.current || pm.open) return
    shown.current[pKey(user)] = 1
    openPM('welcome')
  }, [user, p, introDone, pm.open, openPM, seqRef])

  return null
}
