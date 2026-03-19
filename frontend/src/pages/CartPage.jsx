import { Link, useNavigate } from 'react-router-dom'
import { Trash2, Minus, Plus, ShoppingBag } from 'lucide-react'
import { useCartStore } from '@/store/cartStore'
import Button from '@/components/ui/Button'

export default function CartPage() {
  const items       = useCartStore((s) => s.items)
  const removeFromCart  = useCartStore((s) => s.removeFromCart)
  const updateQuantity  = useCartStore((s) => s.updateQuantity)
  const cartTotal   = useCartStore((s) => s.cartTotal)

  const navigate = useNavigate()

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-[1280px] px-6 py-24 text-center">
        <ShoppingBag size={48} className="mx-auto text-clay mb-4" strokeWidth={1.25} />
        <h1 className="font-serif text-2xl text-charcoal dark:text-dark-text mb-2">
          Your cart is empty
        </h1>
        <p className="text-sm text-warmgray dark:text-dark-text/60 mb-8">
          Browse our collection and add something beautiful.
        </p>
        <Link to="/shop">
          <Button variant="primary">Browse Shop</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-12">
      <h1 className="font-serif text-3xl text-charcoal dark:text-dark-text mb-10">
        Your Cart
      </h1>

      <div className="flex flex-col lg:flex-row gap-8">

        {/* ── Item list ───────────────────────────────── */}
        <div className="flex-1 flex flex-col gap-4">
          {items.map((item) => (
            <div key={item.productId}
              className="flex items-center gap-5 bg-cream dark:bg-dark-card
                         rounded-card shadow-card p-4">

              {/* Thumbnail */}
              {item.thumbnailUrl ? (
                <img
                  src={item.thumbnailUrl}
                  alt={item.name}
                  className="w-20 h-20 object-cover rounded-input shrink-0"
                />
              ) : (
                <div className="w-20 h-20 rounded-input bg-beige dark:bg-dark-border
                                flex items-center justify-center shrink-0">
                  <ShoppingBag size={24} className="text-clay" strokeWidth={1.5} />
                </div>
              )}

              {/* Info */}
              <div className="flex-1 min-w-0">
                <Link to={`/products/${item.slug}`}
                  className="font-sans font-medium text-charcoal dark:text-dark-text
                             hover:text-terracotta transition-colors line-clamp-1">
                  {item.name}
                </Link>
                <p className="text-sm text-warmgray dark:text-dark-text/60 mt-0.5">
                  ₹{Number(item.price).toLocaleString('en-IN')} each
                </p>
              </div>

              {/* Qty stepper */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                  disabled={item.quantity <= 1}
                  className="w-7 h-7 rounded-full border border-beige dark:border-dark-border
                             flex items-center justify-center text-warmgray
                             hover:border-terracotta hover:text-terracotta transition-colors
                             disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <Minus size={13} />
                </button>
                <span className="w-6 text-center text-sm font-medium text-charcoal dark:text-dark-text">
                  {item.quantity}
                </span>
                <button
                  onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                  className="w-7 h-7 rounded-full border border-beige dark:border-dark-border
                             flex items-center justify-center text-warmgray
                             hover:border-terracotta hover:text-terracotta transition-colors"
                >
                  <Plus size={13} />
                </button>
              </div>

              {/* Line total */}
              <span className="w-24 text-right font-semibold text-sm text-charcoal dark:text-dark-text shrink-0">
                ₹{(Number(item.price) * item.quantity).toLocaleString('en-IN')}
              </span>

              {/* Remove */}
              <button
                onClick={() => removeFromCart(item.productId)}
                className="p-1.5 text-taupe hover:text-red-500 transition-colors shrink-0"
                title="Remove"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>

        {/* ── Order summary ────────────────────────────── */}
        <div className="lg:w-80 shrink-0">
          <div className="bg-cream dark:bg-dark-card rounded-card shadow-card p-6 sticky top-6">
            <h2 className="font-serif text-lg text-charcoal dark:text-dark-text mb-4">
              Order Summary
            </h2>

            <div className="space-y-2 mb-4">
              {items.map((item) => (
                <div key={item.productId}
                  className="flex justify-between text-sm">
                  <span className="text-warmgray dark:text-dark-text/70 truncate pr-2 max-w-[60%]">
                    {item.name} × {item.quantity}
                  </span>
                  <span className="text-charcoal dark:text-dark-text font-medium shrink-0">
                    ₹{(Number(item.price) * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-beige dark:border-dark-border pt-3 mb-6">
              <div className="flex justify-between font-semibold text-base">
                <span className="text-charcoal dark:text-dark-text">Total</span>
                <span className="text-charcoal dark:text-dark-text">
                  ₹{cartTotal().toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <Button
              variant="primary"
              className="w-full"
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout
            </Button>

            <Link to="/shop"
              className="block text-center text-xs text-warmgray hover:text-terracotta
                         transition-colors mt-4">
              ← Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
