import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

export default function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="min-h-screen bg-sand dark:bg-dark-bg flex flex-col items-center justify-center px-4 py-16">

      {/* Brand mark */}
      <Link to="/" className="mb-8 block text-center">
        <span className="font-serif text-3xl tracking-[0.2em] text-charcoal dark:text-dark-text uppercase">
          Clayora
        </span>
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
        className="auth-card"
      >
        {/* Heading */}
        {title && (
          <div className="mb-8 text-center">
            <h1 className="font-serif text-2xl sm:text-3xl text-charcoal dark:text-dark-text mb-2">
              {title}
            </h1>
            {subtitle && (
              <p className="font-sans text-sm text-warmgray dark:text-dark-text/70">
                {subtitle}
              </p>
            )}
          </div>
        )}

        {children}
      </motion.div>

      {/* Decorative bottom strip */}
      <div className="mt-10 w-12 h-0.5 bg-terracotta/40 rounded-full" />
    </div>
  )
}
