import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { CheckCircle, Download, ListOrdered } from 'lucide-react'
import { orderService } from '@/services/orderService'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'

function formatDate(val) {
  if (!val) return '—'
  const d = Array.isArray(val) ? new Date(val[0], val[1] - 1, val[2]) : new Date(val)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })
}

export default function OrderConfirmationPage() {
  const { orderId } = useParams()
  const [order,   setOrder]   = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    orderService.getMyById(orderId)
      .then(setOrder)
      .finally(() => setLoading(false))
  }, [orderId])

  if (loading) {
    return <div className="flex justify-center py-24"><Spinner size="lg" /></div>
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-[1280px] px-6 py-24 text-center">
        <p className="font-serif text-xl text-charcoal dark:text-dark-text mb-4">
          Order not found.
        </p>
        <Link to="/account/orders">
          <Button variant="secondary">View My Orders</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">

      {/* Success banner */}
      <div className="flex flex-col items-center text-center mb-10">
        <CheckCircle size={48} className="text-emerald-500 mb-4" strokeWidth={1.5} />
        <h1 className="font-serif text-3xl text-charcoal dark:text-dark-text mb-2">
          Order Confirmed!
        </h1>
        <p className="text-sm text-warmgray dark:text-dark-text/60">
          Thank you for your purchase. Your order has been placed successfully.
        </p>
        <span className="mt-3 inline-block px-3 py-1 bg-sand dark:bg-dark-border
                         rounded-pill font-mono text-xs font-semibold text-charcoal dark:text-dark-text">
          {order.orderNumber}
        </span>
        <p className="text-xs text-taupe mt-1">Placed on {formatDate(order.createdAt)}</p>
      </div>

      <div className="flex flex-col gap-6">

        {/* Items */}
        <section className="bg-cream dark:bg-dark-card rounded-card shadow-card overflow-hidden">
          <h2 className="font-serif text-base text-charcoal dark:text-dark-text px-5 pt-5 pb-3">
            Your Items
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm font-sans">
              <thead>
                <tr className="border-b border-beige dark:border-dark-border text-left">
                  <th className="px-5 py-2.5 font-medium text-warmgray dark:text-dark-text/60">
                    Product
                  </th>
                  <th className="px-5 py-2.5 font-medium text-warmgray dark:text-dark-text/60 text-right">
                    Total
                  </th>
                  <th className="px-5 py-2.5 font-medium text-warmgray dark:text-dark-text/60 text-right">
                    Download
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige dark:divide-dark-border">
                {order.items.map((item, i) => (
                  <tr key={i}>
                    <td className="px-5 py-3 text-charcoal dark:text-dark-text">
                      {item.productName}
                      <span className="ml-2 text-warmgray dark:text-dark-text/60">
                        × {item.quantity}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-medium text-charcoal dark:text-dark-text text-right">
                      ₹{Number(item.lineTotal).toLocaleString('en-IN')}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {item.downloadToken && !item.downloadToken.expired ? (
                        <div>
                          <a
                            href={`/api/downloads/${item.downloadToken.token}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill
                                       text-xs font-medium bg-terracotta text-cream
                                       hover:bg-terracotta/90 transition-colors"
                          >
                            <Download size={12} /> Download
                          </a>
                          <p className="text-[10px] text-taupe mt-0.5">
                            {item.downloadToken.downloadsUsed} / {item.downloadToken.maxDownloads} uses
                          </p>
                        </div>
                      ) : item.downloadToken?.expired ? (
                        <span className="text-xs text-amber-600 italic">
                          Link expired — refresh page
                        </span>
                      ) : (
                        <span className="text-xs text-taupe italic">—</span>
                      )}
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
            <div className="flex justify-between font-semibold text-base border-t border-beige
                            dark:border-dark-border pt-2">
              <span className="text-charcoal dark:text-dark-text">Total Paid</span>
              <span className="text-charcoal dark:text-dark-text">
                ₹{Number(order.totalAmount).toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </section>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/account/orders">
            <Button variant="secondary" className="w-full sm:w-auto gap-2">
              <ListOrdered size={15} /> View All Orders
            </Button>
          </Link>
          <Link to="/shop">
            <Button variant="ghost" className="w-full sm:w-auto">
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
