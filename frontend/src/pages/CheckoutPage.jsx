import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, CreditCard, Lock, Tag } from 'lucide-react'
import { useCartStore } from '@/store/cartStore'
import { checkoutService } from '@/services/checkoutService'
import Button from '@/components/ui/Button'

export default function CheckoutPage() {
  const items      = useCartStore((s) => s.items)
  const cartTotal  = useCartStore((s) => s.cartTotal)
  const clearCart  = useCartStore((s) => s.clearCart)
  const navigate   = useNavigate()

  const [couponCode,  setCouponCode]  = useState('')
  const [placing,     setPlacing]     = useState(false)
  const [error,       setError]       = useState('')

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-[1280px] px-6 py-24 text-center">
        <p className="font-serif text-xl text-charcoal dark:text-dark-text mb-4">
          Your cart is empty.
        </p>
        <Link to="/shop">
          <Button variant="primary">Browse Shop</Button>
        </Link>
      </div>
    )
  }

  const handleSimulateOrder = async () => {
    setError('')
    setPlacing(true)
    try {
      const order = await checkoutService.placeOrder(items, couponCode || null)
      clearCart()
      navigate(`/order-confirmation/${order.id}`)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order. Please try again.')
    } finally {
      setPlacing(false)
    }
  }

  const subtotal = cartTotal()

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-12">

      {/* Back */}
      <Link to="/cart"
        className="inline-flex items-center gap-1.5 text-sm text-warmgray
                   hover:text-terracotta transition-colors mb-8">
        <ArrowLeft size={15} /> Back to Cart
      </Link>

      <h1 className="font-serif text-3xl text-charcoal dark:text-dark-text mb-10">
        Checkout
      </h1>

      <div className="flex flex-col lg:flex-row gap-10">

        {/* ── Left: Payment + Coupon ───────────────────── */}
        <div className="flex-1 flex flex-col gap-6">

          {/* Coupon */}
          <section className="bg-cream dark:bg-dark-card rounded-card shadow-card p-5">
            <h2 className="font-serif text-base text-charcoal dark:text-dark-text mb-3 flex items-center gap-2">
              <Tag size={15} className="text-terracotta" /> Coupon Code
            </h2>
            <div className="flex gap-2">
              <input
                className="input-clay flex-1 text-sm uppercase placeholder:normal-case
                           placeholder:text-warmgray"
                placeholder="Enter coupon code…"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                disabled={placing}
              />
              <Button
                variant="secondary"
                onClick={() => {}}
                disabled
                className="shrink-0 text-xs px-4"
              >
                Apply
              </Button>
            </div>
            <p className="text-xs text-taupe mt-2">
              Coupon is validated when you place your order.
            </p>
          </section>

          {/* Payment method */}
          <section className="bg-cream dark:bg-dark-card rounded-card shadow-card p-5">
            <h2 className="font-serif text-base text-charcoal dark:text-dark-text mb-4 flex items-center gap-2">
              <CreditCard size={15} className="text-terracotta" /> Payment Method
            </h2>

            {/* Disabled real-payment option */}
            <label className="flex items-center gap-3 p-3 rounded-input border border-beige
                               dark:border-dark-border opacity-50 cursor-not-allowed">
              <input type="radio" name="payment" disabled className="accent-terracotta" />
              <span className="flex-1 text-sm text-charcoal dark:text-dark-text">
                Online Payment (Credit / Debit Card / UPI)
              </span>
              <span className="inline-block px-2 py-0.5 rounded-pill text-[10px] font-medium
                               bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                Available Soon
              </span>
            </label>

            {/* Dev mode */}
            <div className="mt-4 p-3 rounded-input border border-dashed border-terracotta/40 bg-sand dark:bg-dark-border/50">
              <p className="text-xs font-mono text-warmgray dark:text-dark-text/60 mb-1">
                DEV MODE — Mock Checkout
              </p>
              <p className="text-xs text-warmgray dark:text-dark-text/50">
                Clicking "Simulate Order" will create a real order record in the database
                with a dummy transaction ID.
              </p>
            </div>
          </section>

          {/* Security note */}
          <div className="flex items-center gap-2 text-xs text-taupe">
            <Lock size={12} />
            <span>Your data is encrypted and secure.</span>
          </div>
        </div>

        {/* ── Right: Order summary + CTA ───────────────── */}
        <div className="lg:w-80 shrink-0">
          <div className="bg-cream dark:bg-dark-card rounded-card shadow-card p-6 sticky top-6">
            <h2 className="font-serif text-lg text-charcoal dark:text-dark-text mb-4">
              Order Summary
            </h2>

            {/* Items */}
            <div className="space-y-2 mb-4">
              {items.map((item) => (
                <div key={item.productId} className="flex justify-between text-sm">
                  <span className="text-warmgray dark:text-dark-text/70 truncate pr-2 max-w-[60%]">
                    {item.name} × {item.quantity}
                  </span>
                  <span className="text-charcoal dark:text-dark-text font-medium shrink-0">
                    ₹{(Number(item.price) * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            {/* Subtotal */}
            <div className="border-t border-beige dark:border-dark-border pt-3 space-y-1.5 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-warmgray dark:text-dark-text/60">Subtotal</span>
                <span className="text-charcoal dark:text-dark-text">
                  ₹{Number(subtotal).toLocaleString('en-IN')}
                </span>
              </div>
              {couponCode && (
                <div className="flex justify-between text-sm">
                  <span className="text-warmgray dark:text-dark-text/60">
                    Coupon ({couponCode})
                  </span>
                  <span className="text-amber-600 text-xs italic">applied at checkout</span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-base border-t
                              border-beige dark:border-dark-border pt-2">
                <span className="text-charcoal dark:text-dark-text">Total</span>
                <span className="text-charcoal dark:text-dark-text">
                  ₹{Number(subtotal).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {error && (
              <p className="text-xs text-red-500 mb-3 text-center">{error}</p>
            )}

            <Button
              variant="primary"
              className="w-full"
              loading={placing}
              onClick={handleSimulateOrder}
            >
              Simulate Order
            </Button>

            <p className="text-[10px] text-center text-taupe mt-3">
              No real payment is charged in dev mode.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
