import api from '@/lib/axios'

export const profileService = {
    getMe: () => api.get('/users/me').then((r) => r.data.data),
    updateMe: (data) => api.put('/users/me', data).then((r) => r.data.data),
}