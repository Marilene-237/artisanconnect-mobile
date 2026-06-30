import React, { createContext, useContext, useState, useEffect } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import api from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { chargerUser() }, [])

  const chargerUser = async () => {
    try {
      const token = await AsyncStorage.getItem('token')
      if (!token) { setLoading(false); return }
      const { data } = await api.get('/auth/me')
      setUser(data)
    } catch {
      await AsyncStorage.multiRemove(['token', 'user'])
    } finally {
      setLoading(false)
    }
  }

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login-json', { email, password })
    await AsyncStorage.setItem('token', data.access_token)
    setUser(data.user)
    return data.user
  }

  const logout = async () => {
    await AsyncStorage.multiRemove(['token', 'user'])
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, chargerUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
