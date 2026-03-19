import { useState, useEffect, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Eye, Search } from 'lucide-react'
import { orderService } from '@/services/orderService'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'

const ORDER_STATUS_COLORS = {
  PENDING:    'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  CONFIRMED:  'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  PROCESSING: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
  COMPLETED:  'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  CANCELLED:  'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  REFUNDED:   'bg-sand text-warmgray dark:bg-dark-border dark:text-dark-text/70',
}

const PAYMENT_STATUS_COLORS = {
  PENDING:  'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  PAID:     'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  FAILED:   'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  REFUNDED: 'bg-sand text-warmgray dark:bg-dark-border dark:text-dark-text/70',
}

function formatDate(val) {
  if (!val) return '—'
  const d = Array.isArray(val) ? new Date(val[0], val[1] - 1, val[2]) : new Date(val)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function AdminOrdersPage() {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [searchParams, setSearchParams] = useSearchParams()

  const fetch = useCallback(async () => {
    setLoading(true)
    try {
      const result = await orderService.getAdminListing(
        Object.fromEntries(searchParams.entries())
      )
      setData(result)
    } catch { /* handled by axios interceptor */ }
    finally { setLoading(false) }
  }, [searchParams])

  useEffect(() => { fetch() }, [fetch])

  const setParam = (key, val) => setSearchParams((prev) => {
    const n = new URLSearchParams(prev)
    if (val) n.set(key, val); else n.delete(key)
    n.delete('page')
    return n
  })

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-serif text-2xl text-charcoal dark:text-dark-text">Orders</h1>
        <p className="text-sm text-warmgray dark:text-dark-text/60 mt-0.5">
          {data?.totalElements ?? 0} total orders
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-taupe" />
          <input
            placeholder="Order #, name or email…"
            defaultValue={searchParams.get('search') || ''}
            onBlur={(e) => setParam('search', e.target.value)}
            className="input-clay pl-9 py-2 text-sm w-64"
          />
        </div>
        <select
          value={searchParams.get('status') || ''}
          onChange={(e) => setParam('status', e.target.value)}
          className="input-clay py-2 text-sm w-44"
        >
          <option value="">All Statuses</option>
          {['PENDING','CONFIRMED','PROCESSING','COMPLETED','CANCELLED','REFUNDED'].map((s) => (
            <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>
          ))}
        </select>
        <select
          value={searchParams.get('paymentStatus') || ''}
          onChange={(e) => setParam('paymentStatus', e.target.value)}
          className="input-clay py-2 text-sm w-44"
        >
          <option value="">All Payments</option>
          {['PENDING','PAID','FAILED','REFUNDED'].map((s) => (
            <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>
          ))}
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
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60">Order #</th>
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60">Customer</th>
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60">Items</th>
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60">Total</th>
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60">Payment</th>
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60">Status</th>
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60">Date</th>
                  <th className="px-5 py-3.5 font-medium text-warmgray dark:text-dark-text/60 text-right">
                    View
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige dark:divide-dark-border">
                {data?.content?.map((o) => (
                  <tr key={o.id} className="hover:bg-sand dark:hover:bg-dark-border/30 transition-colors">

                    {/* Order number */}
                    <td className="px-5 py-4">
                      <span className="font-mono text-xs font-semibold text-charcoal dark:text-dark-text">
                        {o.orderNumber}
                      </span>
                    </td>

                    {/* Customer */}
                    <td className="px-5 py-4">
                      <p className="font-medium text-charcoal dark:text-dark-text line-clamp-1">
                        {o.customerName || '—'}
                      </p>
                      <p className="text-xs text-taupe">{o.customerEmail || ''}</p>
                    </td>

                    {/* Item count */}
                    <td className="px-5 py-4 text-warmgray dark:text-dark-text/70">{o.itemCount}</td>

                    {/* Total */}
                    <td className="px-5 py-4 font-medium text-charcoal dark:text-dark-text">
                      ₹{Number(o.totalAmount).toLocaleString('en-IN')}
                    </td>

                    {/* Payment status */}
                    <td className="px-5 py-4">
                      <span className={`inline-block px-2.5 py-0.5 rounded-pill text-xs font-medium
                                        ${PAYMENT_STATUS_COLORS[o.paymentStatus]}`}>
                        {o.paymentStatus.charAt(0) + o.paymentStatus.slice(1).toLowerCase()}
                      </span>
                    </td>

                    {/* Order status */}
                    <td className="px-5 py-4">
                      <span className={`inline-block px-2.5 py-0.5 rounded-pill text-xs font-medium
                                        ${ORDER_STATUS_COLORS[o.status]}`}>
                        {o.status.charAt(0) + o.status.slice(1).toLowerCase()}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="px-5 py-4 text-warmgray dark:text-dark-text/70 text-xs">
                      {formatDate(o.createdAt)}
                    </td>

                    {/* View detail */}
                    <td className="px-5 py-4">
                      <div className="flex justify-end">
                        <Link
                          to={`/admin/orders/${o.id}`}
                          className="p-1.5 rounded hover:bg-sand dark:hover:bg-dark-border
                                     text-warmgray hover:text-terracotta transition-colors"
                        >
                          <Eye size={15} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
                {!data?.content?.length && !loading && (
                  <tr>
                    <td colSpan={8} className="px-5 py-16 text-center text-warmgray dark:text-dark-text/50">
                      No orders yet. Orders will appear here once customers complete checkout.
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
