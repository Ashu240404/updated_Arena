import { useAuth } from '../context/AuthContext'
import { useStore } from '../data/store'
import { myProfile } from '../utils/profile'

export function useMyProfile() {
  const { user } = useAuth()
  useStore()
  return myProfile(user)
}
