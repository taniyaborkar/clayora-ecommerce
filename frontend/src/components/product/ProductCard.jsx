import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Download } from 'lucide-react'

export default function ProductCard({ product }) {
  const hasDiscount = product.comparePrice && product.comparePrice > product.price
  const discountPct = hasDiscount
    ? Math.round((1 - product.price / product.comparePrice) * 100)
    : null

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
    >
      <Link to={`/products/${product.slug}`} className="group block card overflow-hidden">

        {/* Image */}
        <div className="product-image-wrap aspect-square bg-beige dark:bg-dark-border relative overflow-hidden">
          {product.thumbnailUrl ? (
            <img
              src={product.thumbnailUrl}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Download size={32} className="text-clay" strokeWidth={1.25} />
            </div>
          )}

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {product.isFeatured && (
              <span className="badge bg-terracotta text-cream text-[10px] px-2 py-0.5">Featured</span>
            )}
            {discountPct && (
              <span className="badge bg-charcoal text-cream text-[10px] px-2 py-0.5">
                -{discountPct}%
              </span>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          <p className="text-xs text-taupe dark:text-dark-text/50 font-sans mb-1 uppercase tracking-wide">
            {product.categoryName}
          </p>
          <h3 className="font-serif text-base text-charcoal dark:text-dark-text leading-snug
                         group-hover:text-terracotta transition-colors line-clamp-2 mb-3">
            {product.name}
          </h3>
          <div className="flex items-baseline gap-2">
            <span className="font-sans font-semibold text-charcoal dark:text-dark-text">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {hasDiscount && (
              <span className="text-xs text-taupe line-through">
                ₹{product.comparePrice.toLocaleString('en-IN')}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
