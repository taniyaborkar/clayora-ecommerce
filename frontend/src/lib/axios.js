import axios from 'axios'
import { useAuthStore } from '@/store/authStore'

const api = axios.create({
    baseURL: '/api',
    headers: { 'Content-Type': 'application/json' },
    timeout: 15000,
})

// ── Request interceptor — attach access token ──────────────
api.interceptors.request.use((config) => {
    const token = useAuthStore.getState().accessToken
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }

    // If FormData, remove Content-Type to let browser set multipart boundary
    if (config.data instanceof FormData) {
        delete config.headers['Content-Type']
    }

    return config
})

// ── Response interceptor — handle 401 / token refresh ──────
let isRefreshing = false
let refreshQueue = []

api.interceptors.response.use(
    (response) => response,
    async(error) => {
        const original = error.config
        const status = error.response?.status

        // Handle both 401 (Unauthorized) and 403 (Forbidden) for token refresh
        // 403 can occur when JWT is expired but Spring Security hasn't explicitly returned 401
        const shouldRefresh = (status === 401 || status === 403) && !original._retry

        if (shouldRefresh) {
            original._retry = true

            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    refreshQueue.push({ resolve, reject })
                }).then((token) => {
                    original.headers.Authorization = `Bearer ${token}`
                    return api(original)
                })
            }

            isRefreshing = true
            const refreshToken = useAuthStore.getState().refreshToken

            if (!refreshToken) {
                useAuthStore.getState().logout()
                isRefreshing = false
                return Promise.reject(error)
            }

            try {
                const { data } = await axios.post('/api/auth/refresh', { refreshToken })
                const newAccessToken = data.data.accessToken
                const newRefreshToken = data.data.refreshToken

                useAuthStore.getState().setTokens(newAccessToken, newRefreshToken)
                refreshQueue.forEach(({ resolve }) => resolve(newAccessToken))
                refreshQueue = []

                original.headers.Authorization = `Bearer ${newAccessToken}`
                return api(original)
            } catch (refreshError) {
                refreshQueue.forEach(({ reject }) => reject(refreshError))
                refreshQueue = []
                useAuthStore.getState().logout()
                return Promise.reject(refreshError)
            } finally {
                isRefreshing = false
            }
        }

        return Promise.reject(error)
    }
)

export default api