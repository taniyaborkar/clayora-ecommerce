import api from '@/lib/axios'

export const wishlistService = {
    getAll: () =>
        api.get('/wishlist').then((r) => r.data.data),

    add: (productId) =>
        api.post(`/wishlist/${productId}`).then((r) => r.data.data),

    remove: (productId) =>
        api.delete(`/wishlist/${productId}`).then((r) => r.data),

    check: (productId) =>
        api.get(`/wishlist/${productId}/check`).then((r) => r.data.data),
}