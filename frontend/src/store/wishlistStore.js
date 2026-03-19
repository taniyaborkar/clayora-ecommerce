import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { wishlistService } from '@/services/wishlistService'

// Persists only productIds set for quick O(1) lookup.
// Full item data is fetched from server when needed.
export const useWishlistStore = create(
    persist(
        (set, get) => ({
            productIds: [], // array of productId numbers for quick lookup

            // Load wishlist from server (call after login)
            load: async() => {
                try {
                    const items = await wishlistService.getAll()
                    set({ productIds: items.map((i) => i.productId) })
                } catch { /* not logged in */ }
            },

            // Toggle: add if not present, remove if present
            toggle: async(productId) => {
                const ids = get().productIds
                const isIn = ids.includes(productId)
                    // Optimistic update
                set({ productIds: isIn ? ids.filter((id) => id !== productId) : [...ids, productId] })
                try {
                    if (isIn) {
                        await wishlistService.remove(productId)
                    } else {
                        await wishlistService.add(productId)
                    }
                } catch {
                    // Revert on error
                    set({ productIds: ids })
                }
            },

            isWishlisted: (productId) => get().productIds.includes(productId),

            clear: () => set({ productIds: [] }),
        }), {
            name: 'clayora-wishlist',
            partialize: (state) => ({ productIds: state.productIds }),
        }
    )
)