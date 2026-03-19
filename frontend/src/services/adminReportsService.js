import api from '@/lib/axios'

export const adminReportsService = {
    getSummary: () => api.get('/admin/reports/summary').then((r) => r.data.data),
    getMonthlyRevenue: (months = 6) => api.get('/admin/reports/revenue', { params: { months } }).then((r) => r.data.data),
    getTopProducts: (limit = 5) => api.get('/admin/reports/top-products', { params: { limit } }).then((r) => r.data.data),
}