import api from '@/lib/axios'

export const couponService = {
    getAll: () =>
        api.get('/admin/coupons').then((r) => r.data.data),

    getById: (id) =>
        api.get(`/admin/coupons/${id}`).then((r) => r.data.data),

    create: (data) =>
        api.post('/admin/coupons', data).then((r) => r.data.data),

    update: (id, data) =>
        api.put(`/admin/coupons/${id}`, data).then((r) => r.data.data),

    delete: (id) =>
        api.delete(`/admin/coupons/${id}`).then((r) => r.data),

    validate: (code, subtotal) =>
        api.post('/coupons/validate', { code, subtotal }).then((r) => r.data.data),
}