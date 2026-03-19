import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-sand dark:bg-dark-card border-t border-beige dark:border-dark-border mt-auto">
      <div className="mx-auto max-w-[1280px] px-6 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Brand */}
          <div className="lg:col-span-1">
            <Link to="/" className="font-serif text-2xl tracking-[0.15em] text-charcoal
                                    dark:text-dark-text uppercase block mb-4">
              Clayora
            </Link>
            <p className="font-sans text-sm text-warmgray dark:text-dark-text/70 leading-relaxed max-w-xs">
              Premium ceramic artistry — beautifully crafted digital resources for designers and artists.
            </p>
          </div>

          {/* Shop */}
          <div>
            <h4 className="font-serif text-base text-charcoal dark:text-dark-text mb-4">Shop</h4>
            <ul className="space-y-2.5">
              {['All Products', 'Featured', 'New Arrivals', 'Best Sellers'].map((item) => (
                <li key={item}>
                  <Link to="/shop" className="text-sm text-warmgray dark:text-dark-text/70
                                              hover:text-terracotta transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-serif text-base text-charcoal dark:text-dark-text mb-4">Support</h4>
            <ul className="space-y-2.5">
              {[
                { label: 'FAQ', to: '/faq' },
                { label: 'Contact Us', to: '/contact' },
                { label: 'My Orders', to: '/account/orders' },
                { label: 'Downloads', to: '/account/downloads' },
              ].map(({ label, to }) => (
                <li key={label}>
                  <Link to={to} className="text-sm text-warmgray dark:text-dark-text/70
                                           hover:text-terracotta transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-serif text-base text-charcoal dark:text-dark-text mb-4">Legal</h4>
            <ul className="space-y-2.5">
              {['Privacy Policy', 'Terms of Service', 'Refund Policy'].map((item) => (
                <li key={item}>
                  <Link to="/" className="text-sm text-warmgray dark:text-dark-text/70
                                          hover:text-terracotta transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-beige dark:border-dark-border
                        flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-taupe dark:text-dark-text/50">
            &copy; {new Date().getFullYear()} Clayora. All rights reserved.
          </p>
          <div className="w-8 h-0.5 bg-terracotta/40 rounded-full" />
        </div>
      </div>
    </footer>
  )
}
