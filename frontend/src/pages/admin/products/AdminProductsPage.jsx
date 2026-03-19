import { useState, useEffect, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, Search } from 'lucide-react'
import { productService } from '@/services/productService'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'

const STATUS_COLORS = {
  PUBLISHED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  DRAFT:     'bg-sand text-warmgray dark:bg-dark-border dark:text-dark-text/70',
  ARCHIVED:  'bg-beige text-taupe',
}

export default function AdminProductsPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState(null)
  const [searchParams, setSearchParams] = useSearchParams()

  const fetch = useCallback(async () => {
    setLoading(true)
    try {
      const result = await productService.getAdminListing(
        Object.fromEntries(searchParams.entries())
      )
      setData(result)
    } catch { /* handled by axios interceptor */ }
    finally { setLoading(false) }
  }, [searchParams])

  useEffect(() => { fetch() }, [fetch])

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product? This cannot be undone.')) return
    setDeleteId(id)
    try {
      await productService.delete(id)
      fetch()
    } finally { setDeleteId(null) }
  }

  const handleStatusToggle = async (product) => {
    const next = product.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED'
    await productService.updateStatus(product.id, next)
    fetch()
  }

  const setParam = (key, val) => setSearchParams((prev) => {
    const n = new URLSearchParams(prev)
    if (val) n.set(key, val); else n.delete(key)
    n.delete('page')
    return n
  })

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-2xl text-charcoal dark:text-dark-text">Products</h1>
          <p className="text-sm text-warmgray dark:text-dark-text/60 mt-0.5">
            {data?.totalElements ?? 0} total products
          </p>
        </div>
        <Link to="/admin/products/new">
          <Button variant="primary" className="gap-2">
            <Plus size={16} /> Add Product
          </Button>
        </Link>
      </div>

      {/* Filters row */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-taupe" />
          <input
            placeholder="Search products…"
            defaultValue={searchParams.get('search') || ''}
            onBlur={(e) => setParam('search', e.target.value)}
            className="input-clay pl-9 py-2 text-sm w-60"
          />
        </div>
        <select
          value={searchParams.get('status') || ''}
          onChange={(e) => setParam('status', e.target.value)}
          className="input-clay py-2 text-sm w-40"
        >
          <option value="">All Statuses</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Draft</option>
          <option value="ARCHIVED">Archived</option>
        </select>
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
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60">Product</th>
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60">Category</th>
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60">Price</th>
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60">Status</th>
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60">Sales</th>
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige dark:divide-dark-border">
                {data?.content?.map((p) => (
                  <tr key={p.id} className="hover:bg-sand dark:hover:bg-dark-border/30 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-input bg-beige dark:bg-dark-border overflow-hidden shrink-0">
                          {p.thumbnailUrl
                            ? <img src={p.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                            : <div className="w-full h-full" />
                          }
                        </div>
                        <div>
                          <p className="font-medium text-charcoal dark:text-dark-text line-clamp-1">
                            {p.name}
                          </p>
                          <p className="text-xs text-taupe">/{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-warmgray dark:text-dark-text/70">{p.categoryName}</td>
                    <td className="px-5 py-4 font-medium text-charcoal dark:text-dark-text">
                      ₹{p.price.toLocaleString('en-IN')}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-block px-2.5 py-0.5 rounded-pill text-xs font-medium
                                        ${STATUS_COLORS[p.status]}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-warmgray dark:text-dark-text/70">{p.totalSales}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleStatusToggle(p)} title="Toggle status"
                          className="p-1.5 rounded hover:bg-sand dark:hover:bg-dark-border
                                     text-warmgray hover:text-terracotta transition-colors">
                          {p.status === 'PUBLISHED'
                            ? <ToggleRight size={18} className="text-emerald-500" />
                            : <ToggleLeft size={18} />}
                        </button>
                        <Link to={`/admin/products/${p.id}/edit`}
                          className="p-1.5 rounded hover:bg-sand dark:hover:bg-dark-border
                                     text-warmgray hover:text-terracotta transition-colors">
                          <Pencil size={15} />
                        </Link>
                        <button onClick={() => handleDelete(p.id)}
                          disabled={deleteId === p.id}
                          className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20
                                     text-warmgray hover:text-red-500 transition-colors">
                          {deleteId === p.id ? <Spinner size="sm" /> : <Trash2 size={15} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!data?.content?.length && !loading && (
                  <tr>
                    <td colSpan={6} className="px-5 py-16 text-center text-warmgray dark:text-dark-text/50">
                      No products found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="flex justify-center items-center gap-3 p-4 border-t border-beige dark:border-dark-border">
            <Button variant="secondary" className="px-4 py-1.5 text-xs"
              disabled={data.first}
              onClick={() => setParam('page', parseInt(searchParams.get('page') || 0) - 1)}>
              Previous
            </Button>
            <span className="text-xs text-warmgray">
              Page {(parseInt(searchParams.get('page') || 0)) + 1} of {data.totalPages}
            </span>
            <Button variant="secondary" className="px-4 py-1.5 text-xs"
              disabled={data.last}
              onClick={() => setParam('page', parseInt(searchParams.get('page') || 0) + 1)}>
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
