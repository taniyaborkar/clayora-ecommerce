import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight } from 'lucide-react'
import { categoryService } from '@/services/categoryService'
import { useAuthStore } from '@/store/authStore'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading]       = useState(true)
  const [togglingId, setTogglingId] = useState(null)
  const [deleteId, setDeleteId]     = useState(null)

  const isSuperAdmin = useAuthStore((s) => s.user?.role === 'SUPER_ADMIN')

  const fetch = useCallback(async () => {
    setLoading(true)
    try {
      const data = await categoryService.getAllAdmin()
      setCategories(data)
    } catch { /* handled by axios interceptor */ }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetch() }, [fetch])

  const handleToggle = async (category) => {
    setTogglingId(category.id)
    try {
      await categoryService.toggleActive(category)
      fetch()
    } finally { setTogglingId(null) }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category? Products in it will become uncategorised.')) return
    setDeleteId(id)
    try {
      await categoryService.delete(id)
      fetch()
    } finally { setDeleteId(null) }
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-2xl text-charcoal dark:text-dark-text">Categories</h1>
          <p className="text-sm text-warmgray dark:text-dark-text/60 mt-0.5">
            {categories.length} total categories
          </p>
        </div>
        <Link to="/admin/categories/new">
          <Button variant="primary" className="gap-2">
            <Plus size={16} /> Add Category
          </Button>
        </Link>
      </div>

      {/* Table */}
      <div className="bg-cream dark:bg-dark-card rounded-card shadow-card overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-20"><Spinner size="lg" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm font-sans">
              <thead>
                <tr className="border-b border-beige dark:border-dark-border text-left">
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60">Category</th>
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60">Description</th>
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60">Products</th>
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60">Sort</th>
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60">Status</th>
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige dark:divide-dark-border">
                {categories.map((c) => (
                  <tr key={c.id} className="hover:bg-sand dark:hover:bg-dark-border/30 transition-colors">

                    {/* Name + slug */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-input bg-beige dark:bg-dark-border overflow-hidden shrink-0">
                          {c.imageUrl
                            ? <img src={c.imageUrl} alt="" className="w-full h-full object-cover" />
                            : <div className="w-full h-full" />
                          }
                        </div>
                        <div>
                          <p className="font-medium text-charcoal dark:text-dark-text">{c.name}</p>
                          <p className="text-xs text-taupe">/{c.slug}</p>
                        </div>
                      </div>
                    </td>

                    {/* Description */}
                    <td className="px-5 py-4 text-warmgray dark:text-dark-text/70 max-w-[240px]">
                      <p className="line-clamp-2">{c.description || '—'}</p>
                    </td>

                    {/* Product count */}
                    <td className="px-5 py-4 text-warmgray dark:text-dark-text/70">{c.productCount}</td>

                    {/* Sort order */}
                    <td className="px-5 py-4 text-warmgray dark:text-dark-text/70">{c.sortOrder}</td>

                    {/* Active badge */}
                    <td className="px-5 py-4">
                      <span className={`inline-block px-2.5 py-0.5 rounded-pill text-xs font-medium ${
                        c.isActive
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                          : 'bg-sand text-warmgray dark:bg-dark-border dark:text-dark-text/70'
                      }`}>
                        {c.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {/* Toggle active */}
                        <button
                          onClick={() => handleToggle(c)}
                          disabled={togglingId === c.id}
                          title={c.isActive ? 'Deactivate' : 'Activate'}
                          className="p-1.5 rounded hover:bg-sand dark:hover:bg-dark-border
                                     text-warmgray hover:text-terracotta transition-colors"
                        >
                          {togglingId === c.id
                            ? <Spinner size="sm" />
                            : c.isActive
                              ? <ToggleRight size={18} className="text-emerald-500" />
                              : <ToggleLeft size={18} />
                          }
                        </button>

                        {/* Edit */}
                        <Link
                          to={`/admin/categories/${c.id}/edit`}
                          className="p-1.5 rounded hover:bg-sand dark:hover:bg-dark-border
                                     text-warmgray hover:text-terracotta transition-colors"
                        >
                          <Pencil size={15} />
                        </Link>

                        {/* Delete — SUPER_ADMIN only */}
                        {isSuperAdmin && (
                          <button
                            onClick={() => handleDelete(c.id)}
                            disabled={deleteId === c.id}
                            className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20
                                       text-warmgray hover:text-red-500 transition-colors"
                          >
                            {deleteId === c.id ? <Spinner size="sm" /> : <Trash2 size={15} />}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {!categories.length && !loading && (
                  <tr>
                    <td colSpan={6} className="px-5 py-16 text-center text-warmgray dark:text-dark-text/50">
                      No categories yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
