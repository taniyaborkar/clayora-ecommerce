import api from '@/lib/axios'

export const ticketService = {
    // user
    create: (data) => api.post('/tickets', data).then((r) => r.data.data),
    getMyTickets: (params) => api.get('/tickets/my', { params }).then((r) => r.data.data),
    getMyById: (id) => api.get(`/tickets/my/${id}`).then((r) => r.data.data),
    replyAsUser: (id, data) => api.post(`/tickets/my/${id}/reply`, data).then((r) => r.data.data),
    // admin
    getAdminAll: (params) => api.get('/admin/tickets', { params }).then((r) => r.data.data),
    getAdminById: (id) => api.get(`/admin/tickets/${id}`).then((r) => r.data.data),
    replyAsStaff: (id, data) => api.post(`/admin/tickets/${id}/reply`, data).then((r) => r.data.data),
    updateStatus: (id, status) => api.patch(`/admin/tickets/${id}/status`, { status }).then((r) => r.data.data),
}