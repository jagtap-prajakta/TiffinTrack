import { createContext, useContext, useEffect, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = sessionStorage.getItem('tiffintrack_user')
    return saved ? JSON.parse(saved) : null
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = sessionStorage.getItem('tiffintrack_access')
    if (!token) {
      setLoading(false)
      return
    }
    api.get('/auth/me/')
      .then(({ data }) => {
        setUser(data)
        sessionStorage.setItem('tiffintrack_user', JSON.stringify(data))
      })
      .catch(() => {
        sessionStorage.clear()
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login/', credentials)
    sessionStorage.setItem('tiffintrack_access', data.access)
    sessionStorage.setItem('tiffintrack_refresh', data.refresh)
    const me = await api.get('/auth/me/')
    setUser(me.data)
    sessionStorage.setItem('tiffintrack_user', JSON.stringify(me.data))
    return me.data
  }

  const logout = async () => {
    const refresh = sessionStorage.getItem('tiffintrack_refresh')
    if (refresh) {
      try { await api.post('/auth/logout/', { refresh }) } catch {}
    }
    sessionStorage.clear()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
