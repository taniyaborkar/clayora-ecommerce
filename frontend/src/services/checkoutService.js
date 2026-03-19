import api from '@/lib/axios'

export const checkoutService = {
    placeOrder: (items, couponCode) =>
        api.post('/orders/checkout', {
            items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
            couponCode: couponCode || null,
        }).then((r) => r.data.data),
}