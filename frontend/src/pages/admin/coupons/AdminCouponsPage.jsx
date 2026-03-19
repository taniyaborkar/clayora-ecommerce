import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { couponService } from '@/services/couponService'
import { useAuthStore } from '@/store/authStore'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'

function StatusBadge({ isActive, isExpired }) {
  if (isExpired) {
    return (
      <span className="inline-block px-2.5 py-0.5 rounded-pill text-xs font-medium
                       bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
        Expired
      </span>
    )
  }
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-pill text-xs font-medium ${
      isActive
        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
        : 'bg-sand text-warmgray dark:bg-dark-border dark:text-dark-text/70'
    }`}>
      {isActive ? 'Active' : 'Inactive'}
    </span>
  )
}

function formatExpiry(expiresAt) {
  if (!expiresAt) return '—'
  return new Date(expiresAt).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState([])
  const [loading, setLoading]   = useState(true)
  const [deleteId, setDeleteId] = useState(null)

  const isSuperAdmin = useAuthStore((s) => s.user?.role === 'SUPER_ADMIN')

  const fetch = useCallback(async () => {
    setLoading(true)
    try {
      const data = await couponService.getAll()
      setCoupons(data)
    } catch { /* handled by axios interceptor */ }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetch() }, [fetch])

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon? Any existing orders that used it will retain their discount.')) return
    setDeleteId(id)
    try {
      await couponService.delete(id)
      fetch()
    } finally { setDeleteId(null) }
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-2xl text-charcoal dark:text-dark-text">Coupons</h1>
          <p className="text-sm text-warmgray dark:text-dark-text/60 mt-0.5">
            {coupons.length} total coupons
          </p>
        </div>
        <Link to="/admin/coupons/new">
          <Button variant="primary" className="gap-2">
            <Plus size={16} /> Add Coupon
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
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60">Code</th>
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60">Discount</th>
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60">Min Order</th>
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60">Uses</th>
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60">Expires</th>
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60">Status</th>
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige dark:divide-dark-border">
                {coupons.map((c) => (
                  <tr key={c.id} className="hover:bg-sand dark:hover:bg-dark-border/30 transition-colors">

                    {/* Code */}
                    <td className="px-5 py-4">
                      <span className="font-mono font-semibold text-charcoal dark:text-dark-text
                                       bg-beige dark:bg-dark-border px-2 py-0.5 rounded text-xs tracking-wider">
                        {c.code}
                      </span>
                    </td>

                    {/* Discount value */}
                    <td className="px-5 py-4 text-charcoal dark:text-dark-text font-medium">
                      {c.type === 'PERCENTAGE'
                        ? `${c.value}%${c.maxDiscount ? ` (max ₹${c.maxDiscount})` : ''}`
                        : `₹${Number(c.value).toLocaleString('en-IN')}`
                      }
                    </td>

                    {/* Min order */}
                    <td className="px-5 py-4 text-warmgray dark:text-dark-text/70">
                      {c.minOrderAmount ? `₹${Number(c.minOrderAmount).toLocaleString('en-IN')}` : '—'}
                    </td>

                    {/* Uses */}
                    <td className="px-5 py-4 text-warmgray dark:text-dark-text/70">
                      {c.usedCount}
                      {c.usageLimit ? ` / ${c.usageLimit}` : ''}
                    </td>

                    {/* Expiry */}
                    <td className="px-5 py-4 text-warmgray dark:text-dark-text/70">
                      {formatExpiry(c.expiresAt)}
                    </td>

                    {/* Status badge */}
                    <td className="px-5 py-4">
                      <StatusBadge isActive={c.isActive} isExpired={c.isExpired} />
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/admin/coupons/${c.id}/edit`}
                          className="p-1.5 rounded hover:bg-sand dark:hover:bg-dark-border
                                     text-warmgray hover:text-terracotta transition-colors"
                        >
                          <Pencil size={15} />
                        </Link>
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
                {!coupons.length && !loading && (
                  <tr>
                    <td colSpan={7} className="px-5 py-16 text-center text-warmgray dark:text-dark-text/50">
                      No coupons yet.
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
