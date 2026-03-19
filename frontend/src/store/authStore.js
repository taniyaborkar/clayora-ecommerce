import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
    persist(
        (set, get) => ({
            user: null, // { id, fullName, email, role }
            accessToken: null,
            refreshToken: null,
            isAuthenticated: false,

            // Called after login / register / token refresh
            setAuth: (authData) => set({
                user: {
                    id: authData.userId,
                    fullName: authData.fullName,
                    email: authData.email,
                    role: authData.role,
                },
                accessToken: authData.accessToken,
                refreshToken: authData.refreshToken,
                isAuthenticated: true,
            }),

            // Called on silent token refresh (tokens only, user unchanged)
            setTokens: (accessToken, refreshToken) => set({
                accessToken,
                refreshToken,
            }),

            updateUser: (fields) => set((state) => ({
                user: {...state.user, ...fields },
            })),

            logout: () => set({
                user: null,
                accessToken: null,
                refreshToken: null,
                isAuthenticated: false,
            }),

            // Convenience helpers
            isAdmin: () => ['EDITOR', 'SUPER_ADMIN'].includes(get().user?.role),
            isSuperAdmin: () => get().user?.role === 'SUPER_ADMIN',
        }), {
            name: 'clayora-auth',
            partialState: (state) => ({
                user: state.user,
                accessToken: state.accessToken,
                refreshToken: state.refreshToken,
                isAuthenticated: state.isAuthenticated,
            }),
        }
    )
)