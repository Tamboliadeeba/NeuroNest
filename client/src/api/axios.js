import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
})

// Attach JWT token to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401 globally
api.interceptors.response.use(
  res => res,
  err => {
    // A wrong password/PIN is also a 401: let the login page show that error itself
    const isLogin = /\/auth\/(login|patient-login)$/.test(err.config?.url || '')
    if (err.response?.status === 401 && !isLogin) {
      let role
      try { role = JSON.parse(localStorage.getItem('user'))?.role } catch {}
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = role === 'patient' ? '/patient/login' : '/login'
    }
    return Promise.reject(err)
  }
)

export default api
