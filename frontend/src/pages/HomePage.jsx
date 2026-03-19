import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useFeaturedProducts } from '@/hooks/useProducts'
import { useCategories } from '@/hooks/useCategories'
import ProductCard from '@/components/product/ProductCard'
import Spinner from '@/components/ui/Spinner'
import { useSeoMeta } from '@/hooks/useSeoMeta'
import HeroSection from '@/components/layout/HeroSection'

export default function HomePage() {
  useSeoMeta('Home', 'Discover premium digital ceramic artistry downloads. Unique designs by independent artists.')
  const { products: featured, loading } = useFeaturedProducts()
  const { categories } = useCategories()

  return (
    <div className="bg-cream dark:bg-dark-bg">

      {/* ── HERO ──────────────────────────────────────────── */}
      <HeroSection />

      {/* ── CATEGORIES ────────────────────────────────────── */}
      {categories.length > 0 && (
        <section className="py-20 mx-auto max-w-[1280px] px-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <p className="font-sans text-xs tracking-[0.3em] uppercase text-terracotta mb-3">Browse By</p>
            <h2 className="font-serif text-3xl sm:text-4xl text-charcoal dark:text-dark-text">Collections</h2>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.map((cat, i) => (
              <motion.div key={cat.id}
                initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.06 }}
              >
                <Link to={`/shop?categoryId=${cat.id}`}
                  className="group flex flex-col items-center text-center p-6 rounded-card
                             bg-sand dark:bg-dark-card hover:bg-beige dark:hover:bg-dark-border
                             transition-all duration-300 shadow-card hover:shadow-card-hover">
                  <div className="w-14 h-14 rounded-full bg-beige dark:bg-dark-border mb-4
                                  flex items-center justify-center overflow-hidden">
                    {cat.imageUrl
                      ? <img src={cat.imageUrl} alt={cat.name} className="w-full h-full object-cover" />
                      : <span className="font-serif text-xl text-clay">{cat.name[0]}</span>
                    }
                  </div>
                  <h3 className="font-serif text-base text-charcoal dark:text-dark-text
                                 group-hover:text-terracotta transition-colors">{cat.name}</h3>
                  <p className="text-xs text-taupe mt-1">{cat.productCount} items</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* ── FEATURED PRODUCTS ─────────────────────────────── */}
      <section className="py-20 bg-sand dark:bg-dark-card">
        <div className="mx-auto max-w-[1280px] px-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.5 }}
            className="flex items-end justify-between mb-12"
          >
            <div>
              <p className="font-sans text-xs tracking-[0.3em] uppercase text-terracotta mb-2">Hand-Picked</p>
              <h2 className="font-serif text-3xl sm:text-4xl text-charcoal dark:text-dark-text">Featured Works</h2>
            </div>
            <Link to="/shop" className="hidden sm:flex items-center gap-1.5 text-sm font-sans
                                        font-medium text-terracotta hover:gap-2.5 transition-all">
              View all <ArrowRight size={15} />
            </Link>
          </motion.div>

          {loading ? (
            <div className="flex justify-center py-20"><Spinner size="lg" /></div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {featured.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* ── VALUE PROPS ───────────────────────────────────── */}
      <section className="py-20 mx-auto max-w-[1280px] px-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 text-center">
          {[
            { title: 'Instant Download', desc: 'Access your files immediately after purchase. No waiting.' },
            { title: 'Premium Quality', desc: 'Every asset is handcrafted and reviewed for pixel perfection.' },
            { title: 'Secure Payments', desc: 'Powered by Razorpay, Stripe and PayPal for safe checkout.' },
          ].map((item, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.1 }}
            >
              <div className="w-10 h-0.5 bg-terracotta mx-auto mb-5" />
              <h3 className="font-serif text-xl text-charcoal dark:text-dark-text mb-3">{item.title}</h3>
              <p className="text-sm text-warmgray dark:text-dark-text/70 leading-relaxed max-w-xs mx-auto">
                {item.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  )
}
