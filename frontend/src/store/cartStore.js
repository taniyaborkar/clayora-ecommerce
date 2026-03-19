import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Item shape: { productId, name, slug, thumbnailUrl, price, quantity }

export const useCartStore = create(
    persist(
        (set, get) => ({
            items: [],

            addToCart: (product) => {
                const existing = get().items.find((i) => i.productId === product.productId)
                if (existing) {
                    set((state) => ({
                        items: state.items.map((i) =>
                            i.productId === product.productId ?
                            {...i, quantity: i.quantity + (product.quantity || 1) } :
                            i
                        ),
                    }))
                } else {
                    set((state) => ({
                        items: [...state.items, {...product, quantity: product.quantity || 1 }],
                    }))
                }
            },

            removeFromCart: (productId) =>
                set((state) => ({ items: state.items.filter((i) => i.productId !== productId) })),

            updateQuantity: (productId, qty) => {
                if (qty < 1) return
                set((state) => ({
                    items: state.items.map((i) =>
                        i.productId === productId ? {...i, quantity: qty } : i
                    ),
                }))
            },

            clearCart: () => set({ items: [] }),

            // Computed selectors
            cartCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
            cartTotal: () =>
                get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
        }), {
            name: 'clayora-cart',
            partialize: (state) => ({ items: state.items }),
        }
    )
)