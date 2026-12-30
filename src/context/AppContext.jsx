import { createContext, useContext, useEffect, useState } from 'react'
import { initializeData, readStorage, saveStorage } from '../services/storage.js'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [data, setData] = useState(() => initializeData())
  const [user, setUser] = useState(() => readStorage('assignhub_session', null))
  const [toast, setToast] = useState(null)

  useEffect(() => {
    saveStorage('assignhub_data', data)
  }, [data])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const notify = (message, type = 'success') => setToast({ message, type })

  const login = (email, password) => {
    const found = data.users.find((item) => item.email.toLowerCase() === email.toLowerCase())
    if (!found || found.password !== password) return { ok: false, message: 'Invalid email or password.' }
    if (found.active === false) return { ok: false, message: 'This account is inactive.' }
    saveStorage('assignhub_session', found)
    setUser(found)
    notify(`Welcome back, ${found.name}!`)
    return { ok: true, role: found.role }
  }

  const logout = () => {
    saveStorage('assignhub_session', null)
    setUser(null)
  }

  const updateData = (key, value) => setData((current) => ({ ...current, [key]: typeof value === 'function' ? value(current[key]) : value }))

  const uniqueId = (prefix, key, width = 4) => {
    const year = new Date().getFullYear()
    const highest = (data[key] || []).reduce((max, item) => {
      const match = item.id?.match(/-(\d+)$/)
      return match ? Math.max(max, Number(match[1])) : max
    }, 0)
    return `${prefix}-${year}-${String(highest + 1).padStart(width, '0')}`
  }

  const value = {
    data, setData, user, setUser, login, logout, notify, toast,
    updateData, uniqueId, closeToast: () => setToast(null),
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  return useContext(AppContext)
}
