import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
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

const ALL_STATUSES = ['PENDING', 'CONFIRMED', 'PROCESSING', 'COMPLETED', 'CANCELLED', 'REFUNDED']

function formatDateTime(val) {
  if (!val) return '—'
  const d = Array.isArray(val) ? new Date(val[0], val[1] - 1, val[2], val[3] || 0, val[4] || 0) : new Date(val)
  return d.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

function InfoRow({ label, value }) {
  return (
    <div className="flex justify-between py-2 border-b border-beige dark:border-dark-border last:border-0">
      <span className="text-sm text-warmgray dark:text-dark-text/60">{label}</span>
      <span className="text-sm font-medium text-charcoal dark:text-dark-text text-right max-w-[60%]">
        {value || '—'}
      </span>
    </div>
  )
}

export default function AdminOrderDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [order, setOrder]               = useState(null)
  const [loading, setLoading]           = useState(true)
  const [newStatus, setNewStatus]       = useState('')
  const [statusNotes, setStatusNotes]   = useState('')
  const [saving, setSaving]             = useState(false)
  const [saveError, setSaveError]       = useState('')

  useEffect(() => {
    orderService.getAdminById(id)
      .then((o) => { setOrder(o); setNewStatus(o.status) })
      .catch(() => navigate('/admin/orders'))
      .finally(() => setLoading(false))
  }, [id, navigate])

  const handleStatusSave = async () => {
    if (newStatus === order.status && !statusNotes) return
    setSaving(true)
    setSaveError('')
    try {
      const updated = await orderService.updateStatus(id, { status: newStatus, notes: statusNotes || undefined })
      setOrder(updated)
      setStatusNotes('')
    } catch (err) {
      setSaveError(err.response?.data?.message || 'Failed to update status.')
    } finally { setSaving(false) }
  }

  if (loading) {
    return <div className="flex justify-center py-20"><Spinner size="lg" /></div>
  }

  if (!order) return null

  return (
    <div className="max-w-3xl">
      {/* Back link */}
      <Link to="/admin/orders"
        className="inline-flex items-center gap-1.5 text-sm text-warmgray
                   hover:text-terracotta transition-colors mb-8">
        <ArrowLeft size={15} /> Back to Orders
      </Link>

      {/* Order header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="font-serif text-2xl text-charcoal dark:text-dark-text">
            {order.orderNumber}
          </h1>
          <p className="text-sm text-warmgray dark:text-dark-text/60 mt-1">
            Placed on {formatDateTime(order.createdAt)}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap justify-end">
          <span className={`inline-block px-3 py-1 rounded-pill text-xs font-medium
                            ${ORDER_STATUS_COLORS[order.status]}`}>
            {order.status.charAt(0) + order.status.slice(1).toLowerCase()}
          </span>
          <span className={`inline-block px-3 py-1 rounded-pill text-xs font-medium
                            ${PAYMENT_STATUS_COLORS[order.paymentStatus]}`}>
            {order.paymentStatus.charAt(0) + order.paymentStatus.slice(1).toLowerCase()}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-6">

        {/* Customer info */}
        <section className="bg-cream dark:bg-dark-card rounded-card shadow-card p-5">
          <h2 className="font-serif text-base text-charcoal dark:text-dark-text mb-3">Customer</h2>
          <InfoRow label="Name"  value={order.customerName} />
          <InfoRow label="Email" value={order.customerEmail} />
          {order.userId && <InfoRow label="User ID" value={`#${order.userId}`} />}
        </section>

        {/* Order items */}
        <section className="bg-cream dark:bg-dark-card rounded-card shadow-card overflow-hidden">
          <h2 className="font-serif text-base text-charcoal dark:text-dark-text px-5 pt-5 pb-3">
            Items
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm font-sans">
              <thead>
                <tr className="border-b border-beige dark:border-dark-border text-left">
                  <th className="px-5 py-2.5 font-medium text-warmgray dark:text-dark-text/60">Product</th>
                  <th className="px-5 py-2.5 font-medium text-warmgray dark:text-dark-text/60">Unit price</th>
                  <th className="px-5 py-2.5 font-medium text-warmgray dark:text-dark-text/60">Qty</th>
                  <th className="px-5 py-2.5 font-medium text-warmgray dark:text-dark-text/60 text-right">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige dark:divide-dark-border">
                {order.items.map((item, i) => (
                  <tr key={i}>
                    <td className="px-5 py-3 text-charcoal dark:text-dark-text">{item.productName}</td>
                    <td className="px-5 py-3 text-warmgray dark:text-dark-text/70">
                      ₹{Number(item.unitPrice).toLocaleString('en-IN')}
                    </td>
                    <td className="px-5 py-3 text-warmgray dark:text-dark-text/70">{item.quantity}</td>
                    <td className="px-5 py-3 font-medium text-charcoal dark:text-dark-text text-right">
                      ₹{Number(item.lineTotal).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="border-t border-beige dark:border-dark-border px-5 py-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-warmgray dark:text-dark-text/60">Subtotal</span>
              <span className="text-charcoal dark:text-dark-text">
                ₹{Number(order.subtotal).toLocaleString('en-IN')}
              </span>
            </div>
            {Number(order.discountAmount) > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-warmgray dark:text-dark-text/60">
                  Discount{order.couponCode ? ` (${order.couponCode})` : ''}
                </span>
                <span className="text-emerald-600">
                  − ₹{Number(order.discountAmount).toLocaleString('en-IN')}
                </span>
              </div>
            )}
            <div className="flex justify-between font-semibold text-base border-t border-beige dark:border-dark-border pt-2">
              <span className="text-charcoal dark:text-dark-text">Total</span>
              <span className="text-charcoal dark:text-dark-text">
                ₹{Number(order.totalAmount).toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </section>

        {/* Payment info */}
        <section className="bg-cream dark:bg-dark-card rounded-card shadow-card p-5">
          <h2 className="font-serif text-base text-charcoal dark:text-dark-text mb-3">Payment</h2>
          <InfoRow label="Method"     value={order.paymentMethod} />
          <InfoRow label="Payment ID" value={order.paymentId} />
          <InfoRow label="Status"
            value={
              <span className={`inline-block px-2.5 py-0.5 rounded-pill text-xs font-medium
                                ${PAYMENT_STATUS_COLORS[order.paymentStatus]}`}>
                {order.paymentStatus.charAt(0) + order.paymentStatus.slice(1).toLowerCase()}
              </span>
            }
          />
        </section>

        {/* Notes */}
        {order.notes && (
          <section className="bg-cream dark:bg-dark-card rounded-card shadow-card p-5">
            <h2 className="font-serif text-base text-charcoal dark:text-dark-text mb-2">Notes</h2>
            <p className="text-sm text-warmgray dark:text-dark-text/70 whitespace-pre-wrap">{order.notes}</p>
          </section>
        )}

        {/* Update status */}
        <section className="bg-cream dark:bg-dark-card rounded-card shadow-card p-5">
          <h2 className="font-serif text-base text-charcoal dark:text-dark-text mb-4">Update Status</h2>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label className="label">New status</label>
              <select
                className="input-clay"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
              >
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.charAt(0) + s.slice(1).toLowerCase()}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="label">Notes (optional)</label>
              <textarea
                rows={2}
                className="input-clay resize-none"
                placeholder="Add a note about this status change…"
                value={statusNotes}
                onChange={(e) => setStatusNotes(e.target.value)}
              />
            </div>
            {saveError && <p className="text-sm text-red-500">{saveError}</p>}
            <div>
              <Button
                onClick={handleStatusSave}
                loading={saving}
                disabled={newStatus === order.status && !statusNotes}
                className="min-w-[140px]"
              >
                Save Status
              </Button>
            </div>
          </div>
        </section>

      </div>
    </div>
  )
}
