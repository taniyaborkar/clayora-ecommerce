import api from '@/lib/axios'

export const adminUserService = {
    getAll: (params) => api.get('/admin/users', { params }).then((r) => r.data.data),
    getById: (id) => api.get(`/admin/users/${id}`).then((r) => r.data.data),
    setBlocked: (id, blocked) =>
        api.patch(`/admin/users/${id}/block`, null, { params: { blocked } }).then((r) => r.data.data),
    setRole: (id, role) =>
        api.patch(`/admin/users/${id}/role`, { role }).then((r) => r.data.data),
}