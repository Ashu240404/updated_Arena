import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { ADMIN } from '../config'

const USER_KEY = 'arena_user'
const ADMIN_KEY = 'arena_admin'
const Ctx = createContext(null)

const read = (store, key) => {
  try {
    return window[store].getItem(key)
  } catch (e) {
    return null
  }
}

/** Player login (any username + password, demo only) and the admin session flag. */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => read('localStorage', USER_KEY))
  const [admin, setAdmin] = useState(() => read('sessionStorage', ADMIN_KEY) === '1')

  const login = useCallback((name) => {
    try { localStorage.setItem(USER_KEY, name) } catch (e) { /* ignore */ }
    setUser(name)
  }, [])
  const logout = useCallback(() => {
    try { localStorage.removeItem(USER_KEY) } catch (e) { /* ignore */ }
    setUser(null)
  }, [])
  const adminLogin = useCallback((u, p) => {
    if (u.trim() === ADMIN.username && p === ADMIN.password) {
      try { sessionStorage.setItem(ADMIN_KEY, '1') } catch (e) { /* ignore */ }
      setAdmin(true)
      return true
    }
    return false
  }, [])
  const adminLogout = useCallback(() => {
    try { sessionStorage.setItem(ADMIN_KEY, '0') } catch (e) { /* ignore */ }
    setAdmin(false)
  }, [])

  const value = useMemo(() => ({ user, admin, login, logout, adminLogin, adminLogout }), [user, admin, login, logout, adminLogin, adminLogout])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useAuth = () => useContext(Ctx)
