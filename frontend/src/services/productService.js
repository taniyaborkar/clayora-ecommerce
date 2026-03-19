import api from '@/lib/axios'

export const productService = {
    // Public
    getListing: (params) =>
        api.get('/products', { params }).then((r) => r.data.data),

    getFeatured: () =>
        api.get('/products/featured').then((r) => r.data.data),

    getBySlug: (slug) =>
        api.get(`/products/${slug}`).then((r) => r.data.data),

    // Admin
    getAdminListing: (params) =>
        api.get('/admin/products', { params }).then((r) => r.data.data),

    getAdminById: (id) =>
        api.get(`/admin/products/${id}`).then((r) => r.data.data),

    create: (formData) =>
        api.post('/admin/products', formData).then((r) => r.data.data),

    update: (id, formData) =>
        api.put(`/admin/products/${id}`, formData).then((r) => r.data.data),

    updateStatus: (id, status) =>
        api.patch(`/admin/products/${id}/status`, { status }).then((r) => r.data.data),

    delete: (id) =>
        api.delete(`/admin/products/${id}`).then((r) => r.data),
}