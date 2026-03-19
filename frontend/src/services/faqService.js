import api from '@/lib/axios'

export const faqService = {
    getPublished: () => api.get('/faqs').then((r) => r.data.data),
    // admin
    getAll: () => api.get('/admin/faqs').then((r) => r.data.data),
    getById: (id) => api.get(`/admin/faqs/${id}`).then((r) => r.data.data),
    create: (data) => api.post('/admin/faqs', data).then((r) => r.data.data),
    update: (id, data) => api.put(`/admin/faqs/${id}`, data).then((r) => r.data.data),
    delete: (id) => api.delete(`/admin/faqs/${id}`),
}