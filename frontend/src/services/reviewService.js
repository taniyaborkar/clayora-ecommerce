import api from '@/lib/axios'

export const reviewService = {
    getByProduct: (productId, params) =>
        api.get(`/products/${productId}/reviews`, { params }).then((r) => r.data.data),

    create: (productId, data) =>
        api.post(`/products/${productId}/reviews`, data).then((r) => r.data.data),

    getMy: (params) =>
        api.get('/reviews/my', { params }).then((r) => r.data.data),

    // Admin
    getAdminByProduct: (productId, params) =>
        api.get('/admin/reviews', { params: { productId, ...params } }).then((r) => r.data.data),

    approve: (id) =>
        api.patch(`/admin/reviews/${id}/approve`).then((r) => r.data.data),

    delete: (id) =>
        api.delete(`/admin/reviews/${id}`).then((r) => r.data),
}