import axios from 'axios'

const API_BASE = '/api'

export const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true, // send cookies (auth_token) with every request
})

api.interceptors.request.use((config) => {
  if (config.data && typeof config.data.append === 'function') {
    delete config.headers['Content-Type']
  }
  return config
})

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const status = err.response?.status
    if (status === 401 || status === 403) {
      window.dispatchEvent(new Event('auth-logout'))
    }
    return Promise.reject(err)
  }
)

export default api
