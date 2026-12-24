import React, { createContext, useContext, useState, useEffect } from 'react'
import * as api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('kayto_user')
    return stored ? JSON.parse(stored) : null
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('kayto_token')
    if (token) {
      api
        .getMe()
        .then((res) => {
          setUser(res.data)
          localStorage.setItem('kayto_user', JSON.stringify(res.data))
        })
        .catch(() => {
          localStorage.removeItem('kayto_token')
          localStorage.removeItem('kayto_user')
          setUser(null)
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const persistSession = (data) => {
    localStorage.setItem('kayto_token', data.access_token)
    localStorage.setItem('kayto_user', JSON.stringify(data.user))
    setUser(data.user)
  }

  const doLogin = async (email, password) => {
    const res = await api.login({ email, password })
    persistSession(res.data)
    return res.data.user
  }

  const doSignup = async (name, email, password, role, confirmPassword) => {
    const res = await api.signup({ name, email, password, confirm_password: confirmPassword, role })
    persistSession(res.data)
    return res.data.user
  }

  const logout = () => {
    localStorage.removeItem('kayto_token')
    localStorage.removeItem('kayto_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, login: doLogin, signup: doSignup, logout, isAdmin: user?.role === 'admin', isVendor: user?.role === 'vendor' }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
