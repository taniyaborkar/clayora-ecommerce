import api from '@/lib/axios'

export const orderService = {
    getAdminListing: (params) =>
        api.get('/admin/orders', { params }).then((r) => r.data.data),

    getAdminById: (id) =>
        api.get(`/admin/orders/${id}`).then((r) => r.data.data),

    updateStatus: (id, data) =>
        api.patch(`/admin/orders/${id}/status`, data).then((r) => r.data.data),

    getMyOrders: (params) =>
        api.get('/orders/my', { params }).then((r) => r.data.data),

    getMyById: (id) =>
        api.get(`/orders/my/${id}`).then((r) => r.data.data),
}