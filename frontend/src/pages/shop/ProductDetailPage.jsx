import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShoppingCart, Download, ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react'
import { useProduct } from '@/hooks/useProducts'
import { useCartStore } from '@/store/cartStore'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'
import { useSeoMeta } from '@/hooks/useSeoMeta'

export default function ProductDetailPage() {
  const { slug } = useParams()
  const { product, loading, error } = useProduct(slug)
  useSeoMeta(product?.name, product?.description)
  const [activeImage, setActiveImage] = useState(0)
  const [addedFeedback, setAddedFeedback] = useState(false)

  const addToCart  = useCartStore((s) => s.addToCart)
  const navigate   = useNavigate()

  const handleAddToCart = () => {
    addToCart({
      productId:    product.id,
      name:         product.name,
      slug:         product.slug,
      thumbnailUrl: product.thumbnailUrl,
      price:        product.price,
      quantity:     1,
    })
    setAddedFeedback(true)
    setTimeout(() => setAddedFeedback(false), 2000)
  }

  const handleBuyNow = () => {
    addToCart({
      productId:    product.id,
      name:         product.name,
      slug:         product.slug,
      thumbnailUrl: product.thumbnailUrl,
      price:        product.price,
      quantity:     1,
    })
    navigate('/cart')
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Spinner size="lg" />
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="text-center py-32">
        <p className="font-serif text-2xl text-clay mb-4">Product not found</p>
        <Link to="/shop" className="btn-ghost">← Back to shop</Link>
      </div>
    )
  }

  const allImages = product.imageUrls?.length
    ? product.imageUrls
    : product.thumbnailUrl ? [product.thumbnailUrl] : []

  const hasDiscount = product.comparePrice && product.comparePrice > product.price
  const discountPct = hasDiscount
    ? Math.round((1 - product.price / product.comparePrice) * 100)
    : null

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-12">

      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-taupe mb-10">
        <Link to="/" className="hover:text-terracotta transition-colors">Home</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-terracotta transition-colors">Shop</Link>
        <span>/</span>
        <span className="text-charcoal dark:text-dark-text">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-14">

        {/* ── IMAGE GALLERY ─────────────────────────────── */}
        <div className="flex flex-col gap-4">
          {/* Main image */}
          <div className="aspect-square rounded-card bg-beige dark:bg-dark-border overflow-hidden relative">
            {allImages.length > 0 ? (
              <motion.img
                key={activeImage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                src={allImages[activeImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Download size={48} className="text-clay" strokeWidth={1.25} />
              </div>
            )}

            {/* Nav arrows */}
            {allImages.length > 1 && (
              <>
                <button onClick={() => setActiveImage((i) => (i - 1 + allImages.length) % allImages.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full
                             bg-cream/80 dark:bg-dark-card/80 flex items-center justify-center
                             hover:bg-cream shadow-card transition-colors">
                  <ChevronLeft size={18} />
                </button>
                <button onClick={() => setActiveImage((i) => (i + 1) % allImages.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full
                             bg-cream/80 dark:bg-dark-card/80 flex items-center justify-center
                             hover:bg-cream shadow-card transition-colors">
                  <ChevronRight size={18} />
                </button>
              </>
            )}
          </div>

          {/* Thumbnails */}
          {allImages.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {allImages.map((url, i) => (
                <button key={i} onClick={() => setActiveImage(i)}
                  className={`shrink-0 w-16 h-16 rounded-input overflow-hidden border-2 transition-colors
                    ${i === activeImage ? 'border-terracotta' : 'border-transparent'}`}>
                  <img src={url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── PRODUCT INFO ──────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
          className="flex flex-col"
        >
          <Link to={`/shop?categoryId=${product.category?.id}`}
            className="text-xs font-sans tracking-widest uppercase text-terracotta hover:underline mb-3">
            {product.category?.name}
          </Link>

          <h1 className="font-serif text-3xl sm:text-4xl text-charcoal dark:text-dark-text
                         leading-snug mb-4">
            {product.name}
          </h1>

          {product.shortDescription && (
            <p className="text-sm text-warmgray dark:text-dark-text/70 leading-relaxed mb-6">
              {product.shortDescription}
            </p>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-3 mb-8">
            <span className="font-sans text-3xl font-semibold text-charcoal dark:text-dark-text">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {hasDiscount && (
              <>
                <span className="text-base text-taupe line-through">
                  ₹{product.comparePrice.toLocaleString('en-IN')}
                </span>
                <span className="badge bg-terracotta text-cream text-xs">
                  {discountPct}% off
                </span>
              </>
            )}
          </div>

          {/* Download info */}
          <div className="flex items-center gap-2 text-sm text-warmgray dark:text-dark-text/60 mb-8 p-3
                          bg-sand dark:bg-dark-card rounded-input">
            <Download size={15} className="text-terracotta shrink-0" />
            <span>
              Instant digital download
              {` · ${product.downloadLimit} downloads`}
            </span>
          </div>

          {/* CTA */}
          <Button variant="primary" size="lg" className="w-full sm:w-auto mb-4"
            onClick={handleAddToCart}>
            {addedFeedback
              ? <><CheckCircle size={17} /> Added to Cart</>
              : <><ShoppingCart size={17} /> Add to Cart</>
            }
          </Button>
          <Button variant="secondary" size="lg" className="w-full sm:w-auto"
            onClick={handleBuyNow}>
            Buy Now
          </Button>

          {/* Description */}
          {product.description && (
            <div className="mt-10 pt-8 border-t border-beige dark:border-dark-border">
              <h3 className="font-serif text-lg text-charcoal dark:text-dark-text mb-4">
                Description
              </h3>
              <div className="font-sans text-sm text-warmgray dark:text-dark-text/70
                              leading-relaxed whitespace-pre-line">
                {product.description}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
