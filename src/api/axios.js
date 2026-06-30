import axios from 'axios'
import AsyncStorage from '@react-native-async-storage/async-storage'
import Constants from 'expo-constants'

// URL du backend — change par l'IP de ton PC en développement
// En production, utilise l'URL hébergée
export const API_BASE = Constants.expoConfig?.extra?.apiUrl || 'http://192.168.1.100:8000/api'
export const MEDIA_BASE = API_BASE.replace('/api', '')

export function mediaUrl(url) {
  if (!url) return null
  if (url.startsWith('http')) return url
  return `${MEDIA_BASE}${url.startsWith('/') ? url : '/' + url}`
}

const api = axios.create({
  baseURL: API_BASE,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
})

// Ajouter le token JWT à chaque requête
api.interceptors.request.use(async (config) => {
  try {
    const token = await AsyncStorage.getItem('token')
    if (token) config.headers.Authorization = `Bearer ${token}`
  } catch {}
  return config
})

// Gérer les erreurs 401
api.interceptors.response.use(
  res => res,
  async err => {
    if (err.response?.status === 401) {
      await AsyncStorage.multiRemove(['token', 'user'])
    }
    return Promise.reject(err)
  }
)

export default api
