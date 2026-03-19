import api from '@/lib/axios'

export const categoryService = {
    // Public
    getAll: () =>
        api.get('/categories').then((r) => r.data.data),

    // Admin
    getAllAdmin: () =>
        api.get('/admin/categories').then((r) => r.data.data),

    getAdminById: (id) =>
        api.get(`/admin/categories/${id}`).then((r) => r.data.data),

    create: (formData) =>
        api.post('/admin/categories', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }).then((r) => r.data.data),

    update: (id, formData) =>
        api.put(`/admin/categories/${id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }).then((r) => r.data.data),

    // Flips isActive without touching the stored image
    toggleActive: (category) => {
        const formData = new FormData()
        formData.append('data', new Blob([JSON.stringify({
            name: category.name,
            description: category.description || '',
            isActive: !category.isActive,
            sortOrder: category.sortOrder,
        })], { type: 'application/json' }))
        return api.put(`/admin/categories/${category.id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }).then((r) => r.data.data)
    },

    delete: (id) =>
        api.delete(`/admin/categories/${id}`).then((r) => r.data),
}